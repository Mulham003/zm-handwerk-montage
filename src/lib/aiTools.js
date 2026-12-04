// Werkzeuge der Admin-KI: Termine verwalten (anlegen/verschieben/stornieren/
// sperren), Aufträge erklären, Tages-Briefing und persönliche Notizen.
// Jede Funktion antwortet zweisprachig (lang: "de" | "ar").
import { bookingsStore, blockedSlotsStore, bookingOps } from "@/lib/store";
import { estimateForBooking, PRICE_ITEMS } from "@/lib/pricing";
import { findMaterialTopic, normKb } from "@/lib/aiKnowledge";
import { toWesternDigits, normAr, weatherForecast, formatWeather } from "@/lib/aiResearch";

const NOTES_KEY = "zmhw_assistant_notes";

/* ---------- Basis-Helfer ---------- */

/** Eingabe fürs Parsing vorbereiten (Ziffern, Diakritika, kleiner). */
function prep(text) {
  return normAr(toWesternDigits(String(text || ""))).toLowerCase().replace(/,/g, ",");
}

const WEEK_YMD = { de: ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"] };
const AR_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

export function ymdToStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function nowYmd() {
  return ymdToStr(new Date());
}

export function addDaysYmd(base, delta) {
  const d = new Date(base + "T12:00:00");
  d.setDate(d.getDate() + delta);
  return ymdToStr(d);
}

export function formatDate(ymd, lang) {
  if (!ymd) return "–";
  const d = new Date(ymd + "T12:00:00");
  if (lang === "ar") {
    // غ: weekday ar + dd.mm.yyyy (أرقام غربية بوضوح)
    return `${AR_DAYS[d.getDay()]}, ${ymd.slice(8, 10)}.${ymd.slice(5, 7)}.${ymd.slice(0, 4)}`;
  }
  return `${WEEK_YMD.de[d.getDay()]}, ${ymd.slice(8, 10)}.${ymd.slice(5, 7)}.${ymd.slice(0, 4)}`;
}

function parseIsoOrDe(s) {
  const iso = s.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return ymdToStr(new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])));
  const de = s.match(/(\d{1,2})\.(\d{1,2})\.(?:(\d{2,4}))?/);
  if (de) {
    const day = Number(de[1]);
    const mon = Number(de[2]) - 1;
    let year = de[3] ? Number(de[3]) : new Date().getFullYear();
    if (year < 100) year += 2000;
    const ymd = ymdToStr(new Date(year, mon, day));
    const d = new Date(ymd + "T12:00:00");
    if (d.getDate() === day && d.getMonth() === mon) return ymd;
  }
  return null;
}

/** Datum-Ausdruck (deutsch oder arabisch) im Text finden. */
export function parseDateNL(text) {
  const s = prep(text);
  const today = new Date();
  if (/\bheute\b/.test(s) || s.includes("اليوم")) return nowYmd();
  if (/\bmorgen\b/.test(s)) return addDaysYmd(nowYmd(), 1);
  if (s.includes("بعد غد") || s.includes("بعدغد")) return addDaysYmd(nowYmd(), 2);
  if (s.includes("غدا")) return addDaysYmd(nowYmd(), 1);
  if (/\bübermorgen\b|\buebermorgen\b/.test(s)) return addDaysYmd(nowYmd(), 2);

  const deWeek = { montag: 1, dienstag: 2, mittwoch: 3, donnerstag: 4, freitag: 5, samstag: 6, sonntag: 0 };
  for (const [word, dow] of Object.entries(deWeek)) {
    if (s.includes(word)) {
      const delta = (dow - today.getDay() + 7) % 7 || 7; // nächster, nicht heutiger Tag
      return addDaysYmd(nowYmd(), delta);
    }
  }
  const arWeek = { الاثنين: 1, الثلاثاء: 2, الاربعاء: 3, الخميس: 4, الجمعه: 5, السبت: 6, الاحد: 0 };
  for (const [word, dow] of Object.entries(arWeek)) {
    if (s.includes(word)) {
      const delta = (dow - today.getDay() + 7) % 7 || 7;
      return addDaysYmd(nowYmd(), delta);
    }
  }
  return parseIsoOrDe(s);
}

/** Zeitslot aus dem Text – volle/halbe Stunde bis zum 15-Minuten-Takt. */
export function parseSlot(text) {
  const s = toWesternDigits(text).toLowerCase().replace(/٫/g, ".");
  let m = s.match(/(?:um|الساعة|ساعة)\s*(\d{1,2})(?::(\d{2}))?/);
  if (!m) m = s.match(/(\d{1,2}):(\d{2})/);
  if (!m) m = s.match(/(\d{1,2})\s*uhr/);
  if (!m) return null;
  const h = Number(m[1]);
  const mm = m[2] ? Number(m[2]) : 0;
  if (h < 5 || h > 22 || mm % 15 !== 0) return null;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function slotLabel(slot) {
  const [h, m] = String(slot).split(":").map(Number);
  const end = `${String(h + 2).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  return `${slot}–${end}`;
}

function makeToken() {
  const id = window.crypto?.randomUUID ? window.crypto.randomUUID() : "t" + Date.now().toString(36);
  return id.replace(/-/g, "");
}

function conflict(date, slot) {
  const bookingHit = bookingsStore.all().some((b) => b.appointment_date === date && b.slot_start === slot && b.status !== "cancelled");
  const blockedHit = blockedSlotsStore.all().some((x) => x.date === date && (!x.slot || x.slot === slot));
  return bookingHit || blockedHit;
}

/** Buchungen nach Text-Fragment finden (Name/Service/Adresse/Telefon/Datum). */
export function findBookings(text, opts = {}) {
  const s = prep(text);
  let list = [...bookingsStore.all()];
  if (opts.fromYmd) list = list.filter((b) => (b.appointment_date || "") >= opts.fromYmd);
  if (!s || opts.all) {
    list.sort((a, b) => String(a.appointment_date).localeCompare(String(b.appointment_date)));
    return list;
  }
  const dateHit = parseDateNL(s);
  const byName = list.filter(
    (b) =>
      (b.name && normKb(b.name).includes(normKb(s).slice(0, 12))) ||
      (b.phone && s.replace(/\D/g, "").length > 3 && String(b.phone).replace(/\D/g, "").includes(s.replace(/\D/g, "")))
  );
  if (byName.length) return byName;
  if (dateHit) {
    const byDate = list.filter((b) => b.appointment_date === dateHit && b.status !== "cancelled");
    if (byDate.length) return byDate;
  }
  const byService = list.filter((b) => b.service && normKb(b.service).includes(normKb(s).slice(0, 10)));
  return byService;
}

const STATUS_DE = {
  pending: "offen (wartet)",
  confirmed: "bestätigt",
  delay_proposed: "Verspätung gemeldet",
  reschedule_proposed: "Ersatztermin vorgeschlagen",
  completed: "erledigt",
  cancelled: "storniert"
};
const STATUS_AR = {
  pending: "بانتظار التأكيد",
  confirmed: "مؤكد",
  delay_proposed: "تأجيل مقترح",
  reschedule_proposed: "موعد بديل مقترح",
  completed: "منجز",
  cancelled: "ملغي"
};

/* ---------- Terminliste & Erklärung ---------- */

export function listTermineText(lang, filterText = "") {
  const s = prep(filterText);
  const today = nowYmd();
  let list;
  let head;
  if (/\bheute\b/.test(s) || s.includes("اليوم")) {
    list = [...bookingsStore.all()].filter((b) => b.appointment_date === today && b.status !== "cancelled");
    head = lang === "ar" ? "المواعيد اليوم" : "Termine heute";
  } else if (/\bmorgen\b/.test(s) || s.includes("غدا")) {
    const d = addDaysYmd(today, 1);
    list = [...bookingsStore.all()].filter((b) => b.appointment_date === d && b.status !== "cancelled");
    head = lang === "ar" ? "مواعيد الغد" : "Termine morgen";
  } else if (/\boffen(e)?\b|\bpending\b/.test(s) || s.includes("انتظار")) {
    list = [...bookingsStore.all()].filter((b) => b.status === "pending");
    head = lang === "ar" ? "طلبات بانتظار التأكيد" : "Offene Terminanfragen";
  } else {
    list = [...bookingsStore.all()].filter((b) => (b.appointment_date || "") >= today && b.status !== "cancelled");
    head = lang === "ar" ? "القادم من المواعيد" : "Kommende Termine";
  }
  list.sort((a, b) => `${a.appointment_date}${a.slot_start}`.localeCompare(`${b.appointment_date}${b.slot_start}`));
  if (!list.length) {
    return lang === "ar" ? `${head}: لا يوجد شيء.` : `${head}: nichts gefunden.`;
  }
  const statuses = lang === "ar" ? STATUS_AR : STATUS_DE;
  const lines = list.slice(0, 12).map((b, i) => {
    const price = b.price_total ? ` · ${String(b.price_total).replace(".", ",")} €` : "";
    return `${i + 1}. ${b.name} · ${formatDate(b.appointment_date, lang)} · ${b.appointment_time || slotLabel(b.slot_start)} · ${b.service}${price} · ${statuses[b.status] || b.status}`;
  });
  const pendingCount = [...bookingsStore.all()].filter((b) => b.status === "pending").length;
  const extra = pendingCount && lang !== "ar" ? `\n\n(${pendingCount} offene Anfrage${pendingCount > 1 ? "n" : ""} insgesamt.)` : "";
  return head + ":\n" + lines.join("\n") + extra;
}

/** Material-Hinweis für einen Auftrag (aus der Wissensbasis). */
function materialHint(booking, lang) {
  const topic = findMaterialTopic(`${booking.service || ""} ${booking.message || ""}`);
  if (!topic) return null;
  const items = (lang === "ar" && topic.itemsAr ? topic.itemsAr : topic.items).slice(0, 4);
  const head = lang === "ar" ? `مواد مبدئية (${topic.titleAr}):` : `Material-Check (${topic.title}):`;
  return head + "\n" + items.map((i) => `• ${i.name}`).join("\n");
}

export function describeBookingText(b, lang) {
  const statuses = lang === "ar" ? STATUS_AR : STATUS_DE;
  const n = (v, suffix) => (v ? `${String(v).replace(".", ",")}${suffix ? " " + suffix : ""}` : "–");
  const est = PRICE_ITEMS.find((x) => x.name === b.service);
  const lines = [
    `**${b.name}** · ${statuses[b.status] || b.status}`,
    `${lang === "ar" ? "الخدمة" : "Service"}: ${b.service}${b.quantity ? ` (${b.quantity})` : ""}`,
    `${lang === "ar" ? "الموعد" : "Termin"}: ${formatDate(b.appointment_date, lang)} · ${b.appointment_time || slotLabel(b.slot_start)}`,
    b.address ? `${lang === "ar" ? "العنوان" : "Ort"}: ${b.address}` : "",
    b.phone ? `${lang === "ar" ? "الهاتف" : "Tel"}: ${b.phone}` : "",
    b.message ? `${lang === "ar" ? "الملاحظة" : "Notiz"}: ${b.message}` : "",
    `${lang === "ar" ? "الكلفة المقدرة" : "Kostenschätzung"}: ${n(b.price_total, "€")}` +
      ` · ${lang === "ar" ? "الساعات" : "Std."} ${n(b.price_hours)}` +
      ` · ${lang === "ar" ? "لabor" : "Arbeit"} ${n(b.price_labor, "€")}` +
      (b.price_material ? ` · ${lang === "ar" ? "مواد" : "Material"} ${n(b.price_material, "€")}` : "")
  ].filter(Boolean);

  if (b.status === "pending") {
    lines.push(lang === "ar" ? "\nالخطوة التالية: اتصل بالزبون وأكّد الموعد." : "\nNächster Schritt: anrufen und Termin bestätigen.");
  } else if (b.status === "confirmed") {
    lines.push(
      lang === "ar" ? "\nقبل الموعد: انسخ العنوان، تأكد من مواقف السيارة، حدّث الزبون." : "\nVor dem Termin: Material prüfen, Parken/Anfahrt checken, Kunden kurz erinnern."
    );
  }
  const hint = materialHint(b, lang);
  if (hint) lines.push("\n" + hint);
  if (est?.hint && lang !== "ar") lines.push(`\n(Tarif-Basis: ${est.hint}.)`);
  return lines.join("\n");
}

/* ---------- Termin anlegen (freie Sprache) ---------- */

/** Service-Erkennung: deutsche Namensbestandteile + arabische Aliase. */
const SERVICE_AR = {
  kueche: ["مطبخ", "المطبخ"],
  montage: ["مونتاج", "تجميع", "خزائن"],
  elektro: ["كهرباء", "كهربائي", "مصباح"],
  maler: ["صباغ", "دهان", "جص"],
  zaun: ["سياج"],
  geraete: ["غسالة", "بوتاغاز", "فرن"],
  hausmeister: ["بواب", "صيانة", "إصلاح"],
  sicherheit: ["إنذار", "كاميرا"],
  boden: ["أرضيات", "بلاط"],
  besichtigung: ["معاينة", "زيارة"]
};

function findService(text, services) {
  const n = normKb(prep(text));
  for (const svc of services) {
    const words = normKb(svc.name).split(/[\s,&]+/).filter((w) => w.length > 3);
    if (words.some((w) => n.includes(w))) return svc.name;
    for (const group of Object.values(SERVICE_AR)) {
      if (group.some((g) => n.includes(normKb(g))) && words.some((w) => n.includes(w) || normKb(svc.name).startsWith(w))) return svc.name;
    }
  }
  // Grobe Fallbacks über Preiskatalog-Alias
  const priceMatch = PRICE_ITEMS.find((i) => n.includes(normKb(i.name).slice(0, 10)));
  return priceMatch ? priceMatch.name : /\bsonstiges?\b|مرفقات/.test(n) ? "Sonstiges" : null;
}

/**
 * Freier Termin-Befehl: »termin für Klaus am freitag um 14 uhr Wedding, küche«
 * oder arabisch: »موعد لِـ خالد غداً الساعة ١٠ في فيدين، مطبخ«.
 */
export function createTerminFromText(text, lang) {
  const s = prep(text);
  const today = nowYmd();

  // Name: nach "für/لصالح/الاسم" bis Komma/Nach-Wort
  let name = "";
  let m = s.match(/(?:für|fuer)\s+([^,،]+?)(?=\s+(?:am|um)\b|[،,]|$)/);
  if (!m) m = s.match(/(?:لصالح|لـ|الاسم)\s+([^,،\d]+?)(?=\s+(?:يوم|الساعة|في)|[،,]|$)/);
  if (m) name = m[1].trim().replace(/\s+/g, " ");
  if (!name && /(termin|موعد)/.test(s)) {
    const rest = s.replace(/^(?:neuer\s+)?termin\b|موعد جديد|موعد/, "").trim();
    if (rest && !/^(?:am|um|heute|morgen|اليوم|غدا)/.test(rest)) name = rest.split(/[,،]/)[0].trim();
  }
  if (name && name.length > 60) name = name.slice(0, 60);

  const date = parseDateNL(s);
  const slot = parseSlot(s);
  const addrM = s.match(/(?:in\s+|عند\s+|في\s+)([^,،]+?)(?=\s*$|[،,]|\s+(?:für|am|um|يوم|الساعة)\b)/);
  const address = addrM ? addrM[1].trim().replace(/\s+/g, " ") : "";
  const qtyM = s.match(/(\d+(?:[.,]\d+)?)\s*(lfm|m2|m²|stunden|std|h\b|متر|ساع)/);
  const unit = ({ lfm: "lfm", m2: "m²", "m²": "m²", stunden: "Std.", std: "Std.", h: "Std.", متر: "m", ساع: "Std." })[qtyM?.[2]] || "";
  const quantity = qtyM ? `${qtyM[1]} ${unit}`.trim() : "";

  const missing = [];
  if (!name) missing.push(lang === "ar" ? "اسم الزبون (مثل: «موعد لصالح خالد …»)" : 'den Namen (z. B. »termin für Frau Schmidt …«)');
  if (!date) missing.push(lang === "ar" ? "التاريخ (heute/morgen/Datum)" : "das Datum (z. B. »am Freitag« oder »23.11«)");
  if (!slot) missing.push(lang === "ar" ? "الساعة (مثل: «الساعة العاشرة» أو «10:00»)" : "die Uhrzeit (z. B. »um 14 Uhr«)");
  if (missing.length) {
    return {
      ask: true,
      reply:
        (lang === "ar"
          ? "أحتاج أولاً: " + missing.join(" · ") + "\n\nمثال: «موعد لصالح خالد غداً الساعة 10 في فيدين، مطبخ»"
          : "Es fehlt noch: " + missing.join(" · ") + "\n\nBeispiel: »termin für Frau Schmidt am Freitag um 14 Uhr, Wedding, Küchenmontage«")
    };
  }
  if (date < today) {
    return {
      reply:
        lang === "ar"
          ? `هذا التاريخ (${formatDate(date, lang)}) في الماضي – اختر يوماً مستقبلاً.`
          : `Das Datum (${formatDate(date, lang)}) liegt in der Vergangenheit – bitte einen zukünftigen Tag wählen.`
    };
  }

  const services = JSON.parse(localStorage.getItem("zmhw_services") || "[]") || [];
  const service = findService(s, services);
  if (!service) {
    return {
      ask: true,
      reply:
        (lang === "ar" ? "ما الخدمة المطلوبة بالضبط؟" : "Welche Leistung soll ich eintragen?") +
        "\n" +
        (lang === "ar" ? "مثال: «… مطبخ» أو «… مونتاج»" : "z. B. »…, Küchenmontage« oder »…, Sonstiges«")
    };
  }

  if (conflict(date, slot)) {
    return {
      reply:
        (lang === "ar" ? "هذا الموعد محجوز: " : "Dieses Zeitfenster ist schon belegt: ") +
        `${formatDate(date, lang)} ${slotLabel(slot)}.\n` +
        (lang === "ar" ? "اقترح ساعة أخرى أو أرسل «إلغاء الموعد المحجوز» أولاً." : "Andere Uhrzeit nennen oder den bestehenden Termin erst verschieben.")
    };
  }

  const estimate = estimateForBooking(service, quantity || 1, "normal", address);
  const booking = bookingsStore.create({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    email: "",
    phone: "",
    address,
    service,
    quantity,
    message: lang === "ar" ? "أُنشئ بواسطة المساعد الذكي" : "Angelegt vom KI-Assistenten",
    photos: [],
    price_total: estimate?.totalCost || 0,
    price_hours: estimate?.estimatedHours || 0,
    price_labor: estimate?.laborCost || 0,
    price_material: estimate?.materialCost || 0,
    price_travel: 0,
    price_notes: estimate?.notes || "",
    appointment_date: date,
    slot_start: slot,
    appointment_time: slotLabel(slot),
    slot: slot,
    status: "confirmed",
    access_token: makeToken()
  });
  notifyDataChanged();
  const p = estimate?.totalCost ? ` · ${String(estimate.totalCost).replace(".", ",")} €` : "";
  return {
    booking,
    reply:
      (lang === "ar" ? "✔ الموعد تم إنشاؤه مؤكداً:\n" : "✔ Termin angelegt (bestätigt):\n") +
      `**${booking.name}** · ${formatDate(date, lang)} · ${booking.appointment_time} · ${service}${p}` +
      (lang === "ar" ? "\nانتبه: رقم هاتف الزبون غير مسجل بعد." : "\nHinweis: Telefonnummer des Kunden noch nicht erfasst – nachholen!")
  };
}

/* ---------- Termin-Operationen ---------- */

export function opTermine(text, lang) {
  const s = prep(text);
  const cancel = /^(absage|absagen|stornier|cancel)\b|إلغاء|الغاء|الغي/.test(s);
  const confirm = /^bestätig|^bestaetig|^confirm/.test(s) || s.includes("تأكيد");
  const complete = /^(erledig|abgeschlossen|complete)/.test(s) || s.includes("منجز") || s.includes("تم ال");
  const resched = /^verschieb|^reschedul|^verleg/.test(s) || s.includes("نقل الموعد") || s.includes("إعاد");

  const numM = s.match(/(?:nr|nummer|رقم)\s*#?(\d+)|^#?(\d+)$/);
  const list = findBookings(s.replace(/^(absage|absagen|stornier|bestätig|bestaetig|confirm|erledig|abgeschlossen|complete|verschieb|reschedul|verleg)\w*\s*/, ""), { fromYmd: "0000-00-00", all: false });
  let target = null;
  if (numM) {
    const idx = Number(numM[1] || numM[2]);
    const upcoming = list.sort((a, b) => `${a.appointment_date}${a.slot_start}`.localeCompare(`${b.appointment_date}${b.slot_start}`));
    target = upcoming[idx - 1] || null;
  } else if (list.length === 1) {
    target = list[0];
  } else if (list.length > 1) {
    const sameDate = list.filter((b) => b.appointment_date === parseDateNL(s));
    target = sameDate.length === 1 ? sameDate[0] : null;
  }
  if (!target) {
    const head =
      lang === "ar" ? "لم أتمكن من تحديد الطلب بدقة. اكتب اسم الزبون أو رقمه من القائمة." : "Ich kann den Termin nicht eindeutig finden. Nenne den Namen oder die Nummer aus der Liste.";
    const options = listTermineText(lang, "");
    return { reply: head + "\n\n" + options };
  }

  const label = `${target.name} (${formatDate(target.appointment_date, lang)} · ${target.appointment_time || slotLabel(target.slot_start)})`;
  if (cancel) {
    if (target.status === "cancelled") return { reply: lang === "ar" ? `طلب ${target.name} ملغي أصلاً.` : `„${target.name}“ ist bereits storniert.` };
    bookingOps.cancelBooking(target.id, lang === "ar" ? "ملغي من قبل المساعد الذكي" : "Vom Betrieb abgesagt (KI)");
    notifyDataChanged();
    return { reply: (lang === "ar" ? "✔ تم إلغاء: " : "✔ Absage notiert: ") + label };
  }
  if (confirm) {
    bookingOps.setStatus(target.id, "confirmed");
    notifyDataChanged();
    return { reply: (lang === "ar" ? "✔ تم تأكيد الموعد: " : "✔ Termin bestätigt: ") + label };
  }
  if (complete) {
    bookingOps.setStatus(target.id, "completed");
    notifyDataChanged();
    return { reply: (lang === "ar" ? "✔ تم إتمام الطلب: " : "✔ Auftrag abgeschlossen: ") + label };
  }
  if (resched) {
    const date = parseDateNL(s);
    const slot = parseSlot(s);
    if (!date || !slot) {
      return {
        reply:
          (lang === "ar" ? "أحتاج التاريخ والساعة الجديدة: " : "Neuer Termin braucht Datum + Uhrzeit: ") +
          `${lang === "ar" ? "مثال" : "Beispiel"}: »verschiebe ${target.name} auf ${lang === "ar" ? "الخميس الساعة 11" : "Donnerstag um 11 Uhr"}«`
      };
    }
    if (conflict(date, slot)) {
      return { reply: lang === "ar" ? `الحجز ${formatDate(date, lang)} ${slotLabel(slot)} محجوز.` : `${formatDate(date, lang)} ${slotLabel(slot)} ist schon belegt.` };
    }
    bookingsStore.update(target.id, {
      appointment_date: date,
      slot_start: slot,
      slot: slot,
      appointment_time: slotLabel(slot),
      status: "confirmed",
      proposed_date: "",
      proposed_slot: "",
      delay_minutes: 0
    });
    notifyDataChanged();
    return { reply: (lang === "ar" ? "✔ الموعد الجديد: " : "✔ Zurückgelegt auf ") + `${formatDate(date, lang)} · ${slotLabel(slot)} – ${target.name}` };
  }
  return { reply: lang === "ar" ? "عملية موعد غير واضحة." : "Unklare Termin-Aktion." };
}

/* ---------- Sperren / Freigeben ---------- */

export function blockText(text, lang) {
  const s = prep(text);
  const date = parseDateNL(s);
  if (!date) {
    return { reply: lang === "ar" ? "أي يوم يجب غلق؟ (مثل: «أغلق الخميس بسبب عطلة»)" : "Welcher Tag/Slot? z. B. »sperre donnerstag wegen Urlaub«." };
  }
  let scope = "day";
  let slot = "";
  if (/\bwoche\b|أسبوع/.test(s)) scope = "week";
  else {
    const slotHit = parseSlot(s);
    if (slotHit) {
      scope = "slot";
      slot = slotHit;
    }
  }
  const reasonM = s.match(/(?:wegen|grund|بسبب)\s+(.+?)(?:\s*$)/);
  const reason = reasonM ? reasonM[1].trim() : lang === "ar" ? "محجوز" : "Gesperrt";
  const created = bookingOps.block(date, scope, slot, reason);
  const affected = bookingsStore.all().filter((b) => {
    const d = scope === "week" ? b.appointment_date >= date && b.appointment_date <= addDaysYmd(date, 6) : b.appointment_date === date;
    return d && b.status !== "cancelled";
  });
  notifyDataChanged();
  const ziel =
    scope === "week"
      ? lang === "ar"
        ? `الأسبوع ابتداءً من ${formatDate(date, lang)}`
        : `die ganze Woche ab ${formatDate(date, lang)}`
      : scope === "slot"
        ? `${formatDate(date, lang)} · ${slotLabel(slot)}`
        : formatDate(date, lang);
  return {
    reply:
      (lang === "ar" ? `✔ تم الغلق: ${ziel} (${created.length} إدخال).\n` : `✔ Gesperrt: ${ziel} (${created.length} Einträge).\n`) +
      (affected.length
        ? lang === "ar"
          ? `⚠️ يوجد ${affected.length} موعد بهذا النطاق – عالجه (تنقل/إلغاء) يدوياً.`
          : `⚠️ ${affected.length} Termine sind betroffen – bitte verschieben/stornieren.`
        : "")
  };
}

export function unblockText(text, lang) {
  const s = prep(text);
  const date = parseDateNL(s);
  if (!date) return { reply: lang === "ar" ? "أي يوم يجب التحرير؟" : "Welcher Tag soll freigegeben werden?" };
  const hits = blockedSlotsStore.all().filter((x) => x.date === date);
  if (!hits.length) {
    const upcoming = blockedSlotsStore.all().filter((x) => x.date >= nowYmd()).slice(0, 8);
    return {
      reply:
        (lang === "ar" ? `لا يوجد غلق في ${formatDate(date, lang)}.\n` : `Keine Sperre an ${formatDate(date, lang)}.\n`) +
        (upcoming.length ? (lang === "ar" ? "فترات مغلقة قادمة: " : "Aktuell gesperrt: ") + upcoming.map((u) => `${formatDate(u.date, lang)}${u.slot ? " " + u.slot : ""}`).join(" · ") : "")
    };
  }
  for (const h of hits) bookingOps.unblock(h.id);
  notifyDataChanged();
  return { reply: (lang === "ar" ? `✔ تم تحرير ${formatDate(date, lang)} (${hits.length}).` : `✔ ${formatDate(date, lang)} freigegeben (${hits.length} Einträge).`) };
}

/* ---------- Briefing ---------- */

export async function briefingText(lang) {
  const today = nowYmd();
  const ar = lang === "ar";
  const header = ar ? `📋 تقرير ${formatDate(today, lang)}` : `📋 Briefing ${formatDate(today, lang)}`;
  const parts = [header];

  const todayL = [...bookingsStore.all()].filter((b) => b.appointment_date === today && b.status !== "cancelled");
  if (todayL.length) {
    parts.push(
      (ar ? "\n**المواعيد اليوم:**" : "\n**Heute:**") +
        "\n" +
        todayL
          .sort((a, b) => String(a.slot_start).localeCompare(String(b.slot_start)))
          .map((b) => `• ${b.appointment_time || slotLabel(b.slot_start)} – ${b.name} (${b.service}, ${(ar ? STATUS_AR : STATUS_DE)[b.status]})`)
          .join("\n")
    );
  } else {
    parts.push(ar ? "\nاليوم: لا مواعيد." : "\nHeute: keine Termine.");
  }
  const pending = [...bookingsStore.all()].filter((b) => b.status === "pending");
  if (pending.length) parts.push(ar ? `⏳ بانتظار التأكيد: ${pending.length}` : `⏳ ${pending.length} offene Anfrage(n) – bestätigen!`);
  const soon = [...bookingsStore.all()].filter((b) => b.appointment_date > today && b.status !== "cancelled").sort((a, b) => String(a.appointment_date).localeCompare(String(b.appointment_date))).slice(0, 3);
  if (soon.length) {
    parts.push((ar ? "\n**المواعيد القادمة:**" : "\n**Als nächstes:**") + "\n" + soon.map((b) => `• ${formatDate(b.appointment_date, lang)} ${b.appointment_time || slotLabel(b.slot_start)} – ${b.name}`).join("\n"));
  }
  const blockedSoon = blockedSlotsStore.all().filter((x) => x.date >= today).length;
  if (blockedSoon) parts.push(`🔒 ${ar ? "أيام/فترات مغلقة قادمة" : "Gesperrte Tage/Slots demnächst"}: ${blockedSoon}`);

  try {
    const w = await weatherForecast(2);
    parts.push((ar ? "\n**الطقس في برلين:**" : "\n**Wetter Berlin:**") + "\n" + formatWeather(w, lang, 2));
  } catch {
    // Wetter offline – kein Muss.
  }
  return parts.join("\n");
}

/* ---------- Persönliche Notizen ---------- */

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(NOTES_KEY) || "[]") || [];
  } catch {
    return [];
  }
}
function saveNotes(list) {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(list.slice(-50)));
  } catch {
    // ignore
  }
}

export function noteAdd(raw) {
  const text = String(raw || "").replace(/^(?:merke(?:[- ]?(?:dir|das))?|notier(?:e)?|notiz[:!]?)\s*[:-]?/i, "").trim();
  if (!text) return null;
  const list = loadNotes();
  list.push({ text, ts: Date.now() });
  saveNotes(list);
  return text;
}

export function notesListText(lang) {
  const list = loadNotes();
  if (!list.length) return lang === "ar" ? "لا ملاحظات بعد." : "Noch keine Notizen gespeichert.";
  return (
    (lang === "ar" ? "**ملاحظاتك:**" : "**Deine Notizen:**") +
    "\n" +
    list.map((n, i) => `${i + 1}. ${n.text}`).join("\n")
  );
}

export function removeNoteText(text, lang) {
  const s = prep(text);
  const numM = s.match(/(?:vergiss|مسح|امسح|احذف|lösche|entferne)\s*(?:notiz)?\s*(?:nr|nr\.|رقم)?\s*#?(\d+)/);
  const list = loadNotes();
  if (!list.length) return lang === "ar" ? "لا ملاحظات للحذف." : "Keine Notizen zum Löschen.";
  let idx = -1;
  if (numM) idx = Number(numM[1]) - 1;
  else {
    const fragment = s.replace(/^(?:vergiss|lösche|entferne|مسح|امسح|احذف)\s*(?:notiz)?\s*(?:nr)?\s*/, "").trim();
    idx = list.findIndex((n) => normKb(n.text).includes(normKb(fragment)));
  }
  if (idx < 0 || idx >= list.length) {
    return (lang === "ar" ? "لم أجد هذه الملاحظة. القائمة:\n" : "Notiz nicht gefunden. Liste:\n") + notesListText(lang);
  }
  const removed = list[idx];
  list.splice(idx, 1);
  saveNotes(list);
  return (lang === "ar" ? "✔ حذفت: " : "✔ Gelöscht: ") + removed.text;
}

/** Event für die Admin-Tabellen (Aktualisierung ohne Neuladen). */
export function notifyDataChanged() {
  try {
    window.dispatchEvent(new CustomEvent("zmhw:data-changed"));
  } catch {
    // ignore
  }
}
