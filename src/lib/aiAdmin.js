// Persönlicher Admin-Super-Assistent ("KI"): versteht Deutsch UND Arabisch und
// führt aus: Website-Änderungen (mit Backup), Termine, Auftrags-Erklärungen,
// Recherche (Wikipedia/Wetter/Links), Anleitungen, Materiallisten, Notizen,
// GitHub-Backup + Versionen. Komplett lokal, keine Server/API-Keys.
import { PRICE_ITEMS, RATES, loadPriceOverrides, savePriceOverrides, calculateEstimate, UNIT_LABEL } from "@/lib/pricing";
import { detectLang, toWesternDigits, normAr, wikiSearch, buildSearchLinks, weatherForecast, formatWeather } from "@/lib/aiResearch";
import { findColorWord, applyPalette, getThemeVars, clearTheme, saveThemeVars, applyStoredTheme } from "@/lib/theme";
import { materialReply, guideReply, findMaterialTopic, MATERIAL_KB } from "@/lib/aiKnowledge";
import {
  listTermineText,
  createTerminFromText,
  opTermine,
  blockText,
  unblockText,
  describeBookingText,
  findBookings,
  briefingText,
  noteAdd,
  notesListText,
  removeNoteText
} from "@/lib/aiTools";
import * as gh from "@/lib/aiGithub";

const NAME_KEY = "zmhw_assistant_name";
const UNDO_KEY = "zmhw_assistant_undo";

export function getAssistantName() {
  try {
    return localStorage.getItem(NAME_KEY) || "";
  } catch {
    return "";
  }
}

export function setAssistantName(name) {
  try {
    if (name) localStorage.setItem(NAME_KEY, name);
    else localStorage.removeItem(NAME_KEY);
  } catch {
    // ignore
  }
}

function pushUndo(entry) {
  try {
    const list = JSON.parse(localStorage.getItem(UNDO_KEY) || "[]");
    list.push({ ...entry, ts: Date.now() });
    localStorage.setItem(UNDO_KEY, JSON.stringify(list.slice(-5)));
  } catch {
    // ignore
  }
}

function popUndo() {
  try {
    const list = JSON.parse(localStorage.getItem(UNDO_KEY) || "[]");
    const last = list.pop() || null;
    localStorage.setItem(UNDO_KEY, JSON.stringify(list));
    return last;
  } catch {
    return null;
  }
}

export function hasUndo() {
  try {
    return (JSON.parse(localStorage.getItem(UNDO_KEY) || "[]").length || 0) > 0;
  } catch {
    return false;
  }
}

/* ---------- Normalisierung ---------- */

function norm(s) {
  return String(s)
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/\s+/g, " ")
    .trim();
}

function normAll(s) {
  return norm(normAr(toWesternDigits(s)));
}

function cap(s) {
  const t = String(s || "").trim();
  return t ? t[0].toUpperCase() + t.slice(1) : t;
}

/* ---------- Feld-Kataloge ---------- */

const FIELDS = [
  { field: "phone", label: "Telefonnummer", labelAr: "رقم الهاتف", patterns: ["telefon", "telefonnummer", "handynummer", "phone", "nummer", "هاتف"] },
  { field: "email", label: "E-Mail", labelAr: "البريد الإلكتروني", patterns: ["e-mail", "email", "mailadresse", "mail", "بريد", "ايميل"] },
  { field: "location", label: "Standort", labelAr: "العنوان", patterns: ["standort", "adresse", "ort", "عنوان"] },
  { field: "website", label: "Website/Domain", labelAr: "الموقع الالكتروني", patterns: ["website", "webseite", "domain", "url", "الموقع الالكتروني"] },
  { field: "hero_badge", label: "Hero-Badge", labelAr: "شعار الواجهة", patterns: ["hero badge", "hero-badge", "badge", "شعار"] },
  { field: "hero_title", label: "Hero-Titel", labelAr: "عنوان الواجهة", patterns: ["hero titel", "hero-titel", "ueberschrift", "titel", "العنوان الرئيسي"] },
  { field: "hero_highlight", label: "Hero-Highlight", labelAr: "الكلمة الذهبية", patterns: ["highlight", "betonung", "goldenes wort", "الكلمة الذهبية"] },
  { field: "hero_title_suffix", label: "Hero-Titel-Ende", labelAr: "خاتمة العنوان", patterns: ["titel suffix", "titel-suffix", "titelende", "suffix", "خاتمة العنوان"] },
  { field: "hero_subtitle", label: "Hero-Untertitel", labelAr: "وصف الواجهة", patterns: ["untertitel", "unterzeile", "subtitle", "hero beschreibung", "hero-beschreibung", "وصف الواجهة"] },
  { field: "footer_tagline", label: "Footer-Überschrift", labelAr: "عنوان التذييل", patterns: ["footer ueberschrift", "footer-ueberschrift", "footer titel", "footer-titel", "عنوان التذييل"] },
  { field: "footer_intro", label: "Footer-Einleitung", labelAr: "نص التذييل", patterns: ["footer einleitung", "footer-ueberschrift-intro", "footer-intro", "footer intro", "footer text", "footer-text", "نص التذييل"] }
];

const MULTILINE_FIELDS = ["hero_subtitle", "footer_tagline", "footer_intro"];

const PRICE_ALIASES = [
  { id: "montage", patterns: ["montage", "moebelaufbau", "stundensatz", "مونتاج", "تجميع"] },
  { id: "hausmeister", patterns: ["hausmeister", "kleinreparatur", "بواب", "صيانه"] },
  { id: "elektro", patterns: ["elektro", "elektriker", "كهرب"] },
  { id: "sicherheit", patterns: ["sicherheit", "alarm", "انذار", "كاميرا"] },
  { id: "maler", patterns: ["maler", "spachtel", "streichen", "صباغ", "دهان"] },
  { id: "kueche", patterns: ["kueche", "kuechenmontage", "kuechenzeile", "مطبخ"] },
  { id: "kueche-anschluss", patterns: ["anschlusspaket", "باقه توصيل"] },
  { id: "platte-hpl", patterns: ["hpl", "laminat platte", "laminatplatte"] },
  { id: "platte-holz", patterns: ["massivholz"] },
  { id: "altkueche", patterns: ["altkueche", "alte kueche", "مطبخ قديم"] },
  { id: "waschmaschine", patterns: ["waschmaschine", "غساله"] },
  { id: "geschirrspueler", patterns: ["geschirrspueler", "spuelmaschine", "غساله صحون"] },
  { id: "herd", patterns: ["herd", "بوتاغاز", "فرن"] },
  { id: "zaun-abbau", patterns: ["zaunabbau", "zaun demontieren", "zaun abbau", "نزع سياج"] },
  { id: "zaun-bau", patterns: ["zaunaufbau", "zaun bauen", "بناء سياج"] },
  { id: "boden", patterns: ["boden", "بلاط", "ارضيات"] },
  { id: "besichtigung", patterns: ["besichtigung", "معاينه", "زياره"] },
  { id: "sonstiges", patterns: ["sonstiges", "متنوع"] }
];

const SERVICE_PRICE_MAP = {
  montage: "Montage & Möbelaufbau",
  hausmeister: "Hausmeister-Service",
  elektro: "Elektro & Geräteservice",
  sicherheit: "Alarm- & Sicherheitstechnik"
};

const UNIT_SHORT = { hourly: "€/h", fixed: "€", perMeter: "€/lfm", perArea: "€/m²", inspection: "€ (Basis bis 30 min)" };

/* ---------- Hilfetexte ---------- */

const HELP_DE = [
  "Ich kann – komplett lokal im Browser (nur Recherche/Wetter/Backup nutzen Netz):",
  "",
  "🖥️ Website ändern (jede Änderung wird automatisch als Version gesichert):",
  "  • Preise: »setze montage auf 75« · »kueche: 190« · »boden auf 10 €/m²«",
  "  • Kontakt & Texte: »telefon: 030 12345678« · »setze standort auf Berlin-Mitte«",
  "  • Services: »service küche beschreibung zu …« · »füge service Badsanierung hinzu« · »lösche service X«",
  "  • Design/Farbe: »hintergrund grün« · »farbe blau« · »dunkel« (Nachtmodus) · »design zurück«",
  "  • Auftrag & Preis: »auftrag: küchenmontage 3 lfm, anschlusspaket« · »berechne preis« · »materialliste küche« (PDF mit Kauflinks)",
  "  • Videos & Bilder: »anleitungsvideos zum kleben von solarmodulen« · »bildersuche küchenspiegel« · 📎 Foto anhängen → Foto-Check",
  "",
  "📅 Termine:",
  "  • »termin für Frau Schmidt am Freitag um 14 Uhr Wedding, Küchenmontage«",
  "  • »termine heute« · »termine morgen« · »offene anfragen«",
  "  • »bestätige Schmidt« · »absage Schmidt« · »erledigt Müller« · »verschiebe Schmidt auf dienstag um 11 Uhr«",
  "  • »sperre donnerstag wegen Urlaub« · »entsperre donnerstag«",
  "",
  "📋 Aufträge & Briefing:",
  "  • »brief« – Tagesübersicht + Wetter · »erkläre Auftrag Müller«",
  "",
  "📚 Handwerks-Wissen: »material küche« · »was brauche ich für zaun« · »anleitung waschmaschine anschließen«",
  "",
  "🌐 Recherche: »wetter« · »wiki was ist eloxal« · »suche amazon leistungsstarker akkuschrauber«",
  "",
  "❓ Frei gefragt: »wie lade ich die App aufs Handy?« · »wie viel kostet küche?« – auch unbekannte Fragen bekommst du sofort passende Suchlinks.",
  "",
  "💾 Backup & Versionen:",
  "  • »github token: ghp_…« ( einmalig, bleibt nur in diesem Browser )",
  "  • »github sync« · »github status« · »verlauf« · »setze version 3 zurück« · »rückgängig«",
  "",
  "🧠 Persönlich: »nenn mich Zakaria« · »merke: Montag fürs Lager reservieren« · »notizen«"
].join("\n");

const HELP_AR = [
  "أنا مساعدك الذكي – أعمل كاملاً داخل متصفحك (بدون سيرفر):",
  "",
  "🖥️ تعديل الموقع (كل تعديل يُحفظ تلقائياً كنسخة):",
  "  • الأسعار: «سعر المونتاج 75» · «الهاتف: 030 12345678» · «وصف خدمة المطبخ: النص»",
  "  • «أضف خدمة ترميم حمام» · «احذف خدمة كذا»",
  "  • التصميم واللون: «خلفية خضراء» · «لون أزرق» · «داكن» (الوضع الليلي) · «إعادة التصميم»",
  "  • الطلبات والحساب: «طلب: تركيب مطبخ 3 لفه، باقه توصيل» · «حساب السعر» · «قائمة مواد المطبخ» (PDF مع روابط الشراء)",
  "  • فيديوهات وصور: «فيديوهات تركيب شمسيه» · «بحث صور مقبس» · 📎 ارفق صوره لفحصها",
  "",
  "📅 المواعيد:",
  "  • «موعد لصالح السيد أحمد غداً الساعة 10 في فيدين، مطبخ»",
  "  • «المواعيد اليوم» · «غداً» · «الطلبات المعلقة»",
  "  • «تأكيد الطلب» · «إلغاء موعد السيد أحمد» · «تم الانجاز محمد» · «نقل موعد أحمد إلى الخميس 11»",
  "  • «أغلق الجمعة بسبب إجازة» · «افتح الجمعة»",
  "",
  "📋 الطلبات والتقرير: «تقرير» (ملخص اليوم + الطقس) · «اشرح طلب أحمد»",
  "",
  "📚 معرفة عمل: «مواد مطبخ» · «مواد سياج» · «طريقة تركيب غسالة»",
  "",
  "🌐 استعلام: «الطقس» · «ويكي سور عزل» · «ابحث فرن كهربائي»",
  "",
  "❓ اسأل حر: «كيف أثبّت التطبيق على الهاتف؟» · «كم سعر المطبخ؟» – وحتى الأسئلة غير المعروفة أرسلها برابط بحث جاهز.",
  "",
  "💾 النسخ والاسترجاع:",
  "  • «github token: ghp_…» (مرة واحدة – يبقى في هذا المتصفح فقط)",
  "  • «مزامنة» · «حالة github» · «سجل النسخ» · «استرجع نسخة 3» · «تراجع»",
  "",
  "🧠 شخصي: «اسمي زكريا» · «دوّن: احجز الاثنين للمخزن» · «ملاحظاتي»"
].join("\n");

export function greeting(lang = "de") {
  const name = getAssistantName();
  const h = new Date().getHours();
  const ar = lang === "ar";
  if (ar) {
    const p = h < 11 ? "صباح الخير" : h < 18 ? "أهلاً" : "مساء الخير";
    return `${p}${name ? ", " + name : ""}! 👋 أنا مساعدك الشامل: أعدّل الموقع بالأوامر، أنظم المواعيد، أشرح الطلبات، أجيب عن الاستفسارات وأصنع نسخاً احتياطية تلقائية. اكتب «مساعدة» لكل الأوامر.`;
  }
  const part = h < 11 ? "Guten Morgen" : h < 18 ? "Hallo" : "Guten Abend";
  return `${part}${name ? ", " + name : ""}! 👋 Ich bin dein Super-Assistent: Website-Anpassungen, Termine, Aufträge, Recherche, Anleitungen und Materiallisten – plus automatische GitHub-Backups. Tippe »hilfe«.`;
}

/* ---------- Auto-Backup nach Website-Änderung ---------- */

async function backupNote(label, lang) {
  const ar = lang === "ar";
  gh.snapshot(label, "ki");
  if (!gh.hasToken()) {
    return ar
      ? "\n\n💾 نسخة محفوظة محلياً. لأجل النشر التلقائي على GitHub: أرسل «github token: …» مرة واحدة."
      : "\n\n💾 Lokale Version gespeichert. Für automatische GitHub-Updates einmal »github token: ghp_…« setzen.";
  }
  try {
    const res = await gh.publish(label);
    const short = String(res.sha).slice(0, 7);
    return ar
      ? `\n\n☁️ تم الحفظ تلقائياً على GitHub (Commit ${short}) – التغيير يصل لكل الزوار بعد حوالي دقيقة.`
      : `\n\n☁️ Automatisch auf GitHub gesichert (Commit ${short}) – ab ca. 1 Minute live für alle Besucher.`;
  } catch (err) {
    let msg;
    if (err?.code === "bad-token") msg = ar ? "الرميز غير صحيح أو منتهي." : "Token ungültig/abgelaufen – neu setzen mit »github token: …«.";
    else if (err?.code === "forbidden") msg = ar ? "لا توجد صلاحية كتابة أو المستودع خاطئ." : "Kein Schreibzugriff (Token-Scope/Repo prüfen).";
    else msg = ar ? "GitHub غير متاح الآن (اتصال؟)." : "GitHub nicht erreichbar (offline?)";
    return ar ? `\n\n⚠️ فشل الحفظ في GitHub: ${msg} أرسل «مزامنة» للمحاولة من جديد.` : `\n\n⚠️ GitHub-Sync fehlgeschlagen: ${msg} Mit »github sync« erneut versuchen.`;
  }
}

/* ---------- Haupt-Router ---------- */

export async function handleCommand(raw, ctx) {
  const text = String(raw || "").trim();
  if (!text) {
    return { reply: "Bitte einen Befehl eingeben – »hilfe« zeigt alle Möglichkeiten." };
  }
  const lang = detectLang(text);
  const ar = lang === "ar";
  const t = norm(text);
  const tb = normAll(text); // Arabic-normierte Form

  /* Nacktes GitHub-Token (auch ohne »github token:«-Präfix, auch mit »token/توكن« davor) */
  const bareTok = text.match(/^\s*(?:token|توكن)?\s*[:=]?\s*(ghp_[A-Za-z0-9]+|github_pat_[A-Za-z0-9_-]+)\s*$/i);
  if (bareTok) {
    return tryGithubCommand(`github ${bareTok[1]}`, tb, lang);
  }

  /* Basis-Befehle */
  if (/^(hilfe|help|befehle|was kannst du)/.test(t) || /^(مساعده|مساعدة|الاوامر|اوامر|قدراتك)$/.test(tb)) {
    return { reply: ar ? HELP_AR : HELP_DE };
  }
  if (/^(rueckgaengig|rückgängig|undo|تراجع)$/.test(t)) return undoLast(ctx, lang);

  const nameM = text.match(/(?:nenn mich|ich heiße|ich heisse|mein name ist|اسمي)\s+(.+)$/i);
  if (nameM) {
    const n = cap(nameM[1]);
    setAssistantName(n);
    return { reply: ar ? `تم يا ${n} – هكذا سأناديك من الآن. 👋` : `Alles klar, ${n} – so nenne ich dich ab jetzt. 👋` };
  }

  /* GitHub */
  const git = await tryGithubCommand(text, tb, lang);
  if (git) return git;

  /* Design/Farbe: »hintergrund grün« · »mache die Webseite blau« · »farbe dunkelgrün« · »dunkel« · »design zurück« */
  const designAnswer = await designCommand(tb, lang);
  if (designAnswer) return designAnswer;

  /* FAQ: App aufs Handy laden/installieren – auch frei formuliert
     (z. B. »gib mir einen link damit ich die app herunterladen kann«) */
  if (isAppQuestion(t, tb)) return appInstallReply(lang);

  /* Versionen & Rollback */
  if (/^(verlauf|versionen|historie)/.test(t) || /^(سجل النسخ|النسخ السابقه)$/.test(tb)) {
    return listVersions(lang);
  }
  if (/^(rücksetzen|rollback|herstellen|setze .+ (zuerück|zurück)|استرجع|ارجع نسخه)/.test(t) || /^(استرجع|ارجع نسخه)/.test(tb)) {
    return restoreVersion(text, lang);
  }

  /* Briefing */
  if (/^(brief|uebersicht|übersicht|tagesplan|was steht an)/.test(t) || /^(تقرير|ملخص)/.test(tb)) {
    return { reply: await briefingText(lang) };
  }

  /* Notizen */
  if (/^(zeig notizen|notizen$|notizen zeigen|notizen anzeigen|list notizen)/.test(t) || /^(ملاحظاتي|اعرض الملاحظات)$/.test(tb)) {
    return { reply: notesListText(lang) };
  }
  if (/^(merke|notier|notiz[:!? ])/.test(t) || (/^(دون|سجل|ملاحظه)/.test(tb) && !/نسخ/.test(tb))) {
    const added = noteAdd(text);
    return { reply: added ? (ar ? `✔ حُفظت الملاحظة: «${added}»` : `✔ Notiz gespeichert: „${added}“`) : notesListText(lang) };
  }
  if (/^(vergiss|lösche notiz|entferne notiz)/.test(t) || /^(امسح ملاحظه|احذف ملاحظه)$/.test(tb)) {
    return { reply: removeNoteText(text, lang) };
  }

  /* Auftrag posten & Preis berechnen + Materialliste/PDF + Anleitungsvideos + Bildersuche */
  const orderAnswer = orderBranch(text, tb, lang);
  if (orderAnswer) return orderAnswer;

  /* Reiter öffnen: »öffne termine« · «افتح المواعيد» … */
  const panelAnswer = panelBranch(text, tb, lang);
  if (panelAnswer) return panelAnswer;

  /* Termine: Operationen (absage/bestätige/verschiebe/erledigt/sperre) */
  if (
    /^(absage|absagen|stornier|bestätige|bestaetige|erledigt|abgeschlossen|verschiebe|verleg)/.test(t) ||
    /^(sperre|blockier)/.test(t) ||
    /^(entsperr|hebe (die|den)? ?sperre)/.test(t) ||
    /^(الغاء|الغي)/.test(tb) ||
    /^(تأكد|تأكيد)/.test(tb) ||
    /^(تم الانجاز|منجز)/.test(tb) ||
    /^(نقل الموعد|نقل موعد)/.test(tb) ||
    /^(سد يوم|اغلق)/.test(tb) ||
    /^(افتح يوم)/.test(tb)
  ) {
    if (/^(sperre|blockier)/.test(t) || /^(سد يوم|اغلق)/.test(tb)) return blockText(text, lang);
    if (/^(entsperr|hebe (die|den)? ?sperre)/.test(t) || /^(افتح يوم|فتح يوم)/.test(tb)) return unblockText(text, lang);
    return opTermine(text, lang);
  }

  /* Termin-Übersicht */
  if (/^(termine|terminkalender|kalender|zeig termine|offene)/.test(t) || /^(المواعيد|مواعيد|طلبات بانتظار)/.test(tb)) {
    return { reply: listTermineText(lang, text) };
  }

  /* Termin anlegen */
  if (/^(termin |neuer termin|buche einen|plane einen)/.test(t) || /^(موعد)/.test(tb)) {
    return createTerminFromText(text, lang);
  }

  /* Aufträge erklären */
  if (/^(erklär|details zu|einzelheiten zu|was ist mit dem auftrag|was macht auftrag|zeig auftrag)/.test(t) || /^(اشرح|وضح|تفاصيل الطلب|اعرض الطلب)/.test(tb)) {
    return explainOrder(text, lang);
  }

  /* Material (Werkstatt-Wissen) */
  if (/(\bmaterial\b|einkaufsliste|was brauche ich)/.test(tb) || /^(مواد)/.test(tb)) {
    const mat = materialReply(text, lang);
    const q = mat.topic ? mat.topic.title : text.replace(/^(material|مواد)\s*/i, "");
    return { reply: mat.reply, links: buildSearchLinks(q, lang) };
  }

  /* Anleitung */
  if (/^(anleitung|how|wie montier|wie bau|wie ersetze|kannst du mir zeigen)/.test(t) || /^(طريقه|دليل|خطوات|كيف)/.test(tb)) {
    const guide = guideReply(text, lang);
    const q = guide.guide ? guide.guide.title + " anleitung" : text;
    return { reply: guide.reply, links: buildSearchLinks(`${q} youtube`, lang) };
  }

  /* Recherche: Wikipedia */
  if (/^(wiki|wikipedia)/.test(t) || /^(ويكي)/.test(tb)) {
    return wikiAnswer(text.replace(/^(wikipedia|wiki|ويكي)\s*/, ""), lang);
  }

  /* Wetter */
  if (/^(wetter)/.test(t) || /^(الطقس|طقس)/.test(tb)) {
    try {
      const w = await weatherForecast(3);
      return { reply: (ar ? "**الطقس في برلين:**\n" : "**Wetter Berlin:**\n") + formatWeather(w, lang, 3) };
    } catch {
      return { reply: ar ? "تعذر جلب الطقس الآن (اتصال؟)." : "Wetter aktuell nicht erreichbar (Netz?)." };
    }
  }

  /* Weblink-Suche */
  if (/^(suche|such|google|oeffne|finde) ?(nach)? ?/.test(t) || /^(بحث|ابحث)/.test(tb)) {
    const query = text.replace(/^(google nach|suche nach|such nach|suche|such|finde|oeffne|open|بحث|ابحث)\s*/i, "").trim() || text;
    return { reply: ar ? `روابط نتائج «${query}»:` : `Direktlinks für „${query}“:`, links: buildSearchLinks(query, lang) };
  }

  /* Fragen zu Website-Daten (auch frei formulierte Preis-Fragen; Befehle mit Zahl bleiben Befehle) */
  if (
    /^(was|wie)\s+ist/.test(t) || /^zeig/.test(t) || /^list/.test(t) || /^(ist|kostet)/.test(t) ||
    (/(wie viel|wie teuer|kosten|kostet)/.test(t) && !/\d/.test(t)) ||
    /^(اسعار|الاسعار|الهاتف|الخدمات|العنوان)/.test(tb) ||
    (/^(كم |سعر |اسعار|بكم )/.test(tb) && !/\d/.test(tb))
  ) {
    const answer = answerQuestion(t, tb, lang, ctx);
    if (answer) return { reply: answer };
  }

  /* Services hinzufügen/löschen (de + ar) */
  const addM =
    text.match(/^füge\s+(?:einen\s+|eine\s+|neuen\s+|neue\s+)?service\s+(.+?)(?:\s+hinzu)?(?:\s+mit(?:\s+beschreibung)?\s+(.+))?$/i) ||
    tb.match(/^(?:افض|أضف)\s+خدمه?\s+(.+?)(?:\s+وصف\s+(.+))?$/);
  if (addM) return addService(cap(addM[1]), addM[2] || "", ctx, lang);

  const delM = text.match(/^(?:lösche|entferne)\s+(?:den\s+|die\s+)?service\s+(.+)$/i) || tb.match(/^(?:احذف|امسح)\s+خدمه?\s+(.+)$/);
  if (delM) return deleteServiceByName(delM[1], ctx, lang);

  /* Service-Felder */
  const svc = parseServiceCommand(text);
  if (svc) return updateServiceField(svc, ctx, lang);

  /* Feld setzen: »setze X auf Y« / »X: Y« / arabisch */
  const setM = text.match(/^(?:setze|ändere|aendere|wechsle|update)\s+(?:den\s+|die\s+|das\s+)?(.+?)\s+(?:auf|zu)\s+(.+)$/i);
  const setAr = tb.match(/^(?:اضبط|غير|عدل)\s+(?:ال)?(.+?)\s+(?:على|الي|:)\s*(.+)$/);
  const colonM = text.match(/^([a-zäöüß\- ]{2,30}):\s*(.+)$/i);
  if (setM || setAr || colonM) {
    const target = setM ? setM[1] : setAr ? setAr[1] : colonM[1];
    const value = (setM ? setM[2] : setAr ? setAr[2] : colonM[2]).trim();
    const f = findField(target);
    if (f) return setSiteField(f, value, ctx, lang);
    if (setM || setAr) {
      const p = findPriceAlias(target);
      if (p) {
        const n = parseNumberLoose(value);
        if (n) return setPrice(p.id, n, ctx, lang);
      }
    }
  }

  /* Preis setzen: alias + Zahl */
  const price = parsePriceCommand(text);
  if (price) return setPrice(price.id, price.value, ctx, lang);
  if (setM) {
    const p2 = findPriceAlias(setM[1]);
    if (p2) {
      const n2 = parseNumberLoose(setM[2]);
      if (n2) return setPrice(p2.id, n2, ctx, lang);
    }
  }

  /* Freie Frage ohne Befehl → wenigstens perfekte Suchlinks statt „nicht verstanden“ */
  if (looksLikeQuestion(text, t, tb)) {
    const q = text.replace(/[?؟!]+$/g, "").trim();
    return {
      reply: ar
        ? "على هذا السؤال لا يوجد عندي جواب جاهز – لكن هذه أفضل روابط لتعرف الأجوبة فوراً 👇\nولرؤية كل ما أستطيع فعله: اكتب «مساعدة»."
        : "Hierauf habe ich keine eigene Antwort parat – aber mit diesen Links findest du es in Sekunden selbst 👇\nAlles, was ich kann, siehst du mit »hilfe«.",
      links: buildSearchLinks(q, lang)
    };
  }

  /* Verstanden nicht */
  return {
    reply: ar
      ? "لم أفهم تماماً. اكتب «مساعدة» لكل الأوامر – مثلاً «سعر المونتاج 75» أو «موعد غداً الساعة 10» أو «خلفية خضراء». 💪"
      : "Das habe ich nicht ganz verstanden. Tippe »hilfe« – z. B. »setze montage auf 75«, »hintergrund grün«, »termin für Frau Schmidt am Freitag« oder »material küche«. 💪"
  };
}

/* ---------- GitHub-Befehle ---------- */

async function tryGithubCommand(text, tb, lang) {
  const ar = lang === "ar";
  const isGithub = /^(github)/.test(tb) || /^(جيتهوب|جيت هوب)/.test(tb);
  const isQuickSync = /^(مزامنة|مزامنه|احفظ|حفظ في جيتهوب|نسخه احتياطيه)$/.test(tb);
  if (!isGithub && !isQuickSync) return null;

  let rest = text.replace(/^(github|جيتهوب|جيت هوب)\s*/i, "").trim();
  if (isQuickSync) rest = "sync";
  const rs = norm(rest);
  const rsAr = normAr(toWesternDigits(rest)).toLowerCase();

  const tok = rest.match(/^(?:token|توكن)\s*[:=]?\s*(\S+)$/i) || (/^(ghp_\S+|github_pat_\S+)$/i.test(rest.trim()) ? [null, rest.trim()] : null);
  if (tok) {
    const val = tok[1];
    if (val.startsWith("ghp_") && val.length < 40) {
      return { reply: ar
        ? "التوكن مقطوع (استبدل التوكن الكلاسيكي 36 حرفًا بعد «ghp_»). أرسل التوكن كاملاً مرة أخرى."
        : "Das Token wirkt abgeschnitten (klassische GitHub-Tokens haben 36 Zeichen nach `ghp_`). Bitte nochmal das vollständige Token senden." };
    }
    if (!/^(ghp_|github_pat_)/.test(val) && val.length < 30) {
      return { reply: ar ? "هذا لا يشبه توكن GitHub (يبدأ بـ ghp_ أو github_pat_)." : "Das sieht nicht nach einem GitHub-Token aus (beginnt mit `ghp_` oder `github_pat_`)." };
    }
    gh.setToken(val);
    try {
      const login = await gh.testToken();
      return { reply: ar ? `✔ حفظت التوكن (الحساب: ${login}). من الآن سأرفع كل تعديل تلقائياً إلى GitHub.` : `✔ Token gespeichert (Konto: ${login}). Ab jetzt sichere ich jede Website-Änderung automatisch als Commit.` };
    } catch (err) {
      gh.clearToken();
      return {
        reply: ar ? `❌ التوكن غير صالح (${err.message}) – لم أحفظه. أنشئ واحداً جديداً ثم أرسله من جديد.` : `❌ Token nicht nutzbar (${err.message}) – nicht gespeichert.`,
        links: [{ label: ar ? "إنشاء توكن جديد" : "GitHub Token erstellen", url: "https://github.com/settings/personal-access-tokens/new" }]
      };
    }
  }
  if (/^(token test|token pruf|token pruef)/.test(rs)) {
    try {
      const login = await gh.testToken();
      return { reply: (ar ? "التوكن صالح، الحساب: " : "Token ok, Konto: ") + login };
    } catch (err) {
      return { reply: (ar ? "فشل الفحص: " : "Test fehlgeschlagen: ") + err.message };
    }
  }
  if (/^(token loeschen|token entfernen)/.test(rs) || /^(امسح توكن|احذف توكن)/.test(rsAr)) {
    gh.clearToken();
    return { reply: ar ? "✔ مسحت التوكن من هذا المتصفح." : "✔ Token aus diesem Browser gelöscht." };
  }
  const repoM = rest.match(/^(?:repo)\s*[:=]?\s*([\w.\-]+\/[\w.\-]+)/i);
  if (repoM) {
    const r = gh.setRepo(repoM[1]);
    return { reply: (ar ? "المستودع الآن: " : "Repo gesetzt: ") + r };
  }
  if (/^(status|info)/.test(rs) || rest.includes("حالة")) {
    const st = gh.statusInfo();
    return {
      reply:
        (ar ? "**حالة GitHub:**" : "**GitHub-Status:**") +
        `\n${ar ? "التوكن" : "Token"}: ${st.token ? "✔" : "✖"}\n${ar ? "المستودع" : "Repo"}: ${st.repo}\n${ar ? "نسخ محفوظة محلياً" : "Lokale Versionen"}: ${st.localVersions}\n${ar ? "آخر نسخة منشورة" : "Letzte gepushte Version"}: ${st.appliedVersion ? new Date(st.appliedVersion).toLocaleString(ar ? "ar" : "de-DE") : "–"}`
    };
  }
  if (/^(sync|backup|push)/.test(rs) || isQuickSync) {
    if (!gh.hasToken()) {
      return {
        reply: ar
          ? "أحتاج مرة واحدة توكن كتابة (نطاق واحد: هذا المستودع، صلاحية Contents: Read/Write). أنشئه وأرسل: «github token: ghp_…»"
          : "Dafür brauche ich einmal dein Schreib-Token (nur dieses Repo, Permission `Contents: Read/Write`). Danach: »github token: ghp_…«",
        links: [{ label: ar ? "إنشاء توكن" : "GitHub Token erstellen", url: "https://github.com/settings/personal-access-tokens/new" }]
      };
    }
    const note = await backupNote(ar ? "نسخ احتياطي يدوي" : "Manuelles Backup", lang);
    return { reply: note.replace(/^\n\n/, "⬆️ ") };
  }
  return {
    reply: ar
      ? "أوامر GitHub: «github token: ghp_…» · «github status» · «github sync» · «github token löschen» · «github repo: benutzer/name»"
      : "GitHub-Befehle: »github token: ghp_…« · »github status« · »github sync« · »github token löschen« · »github repo: benutzer/name«"
  };
}

/* ---------- Versionen, Rollback, Undo ---------- */

async function listVersions(lang) {
  const ar = lang === "ar";
  const local = gh.historyLocal();
  const lines = local
    .slice(0, 10)
    .map((e, i) => `${i + 1}. ${e.label} · ${new Date(e.ts).toLocaleString(ar ? "ar" : "de-DE")}`)
    .join("\n");
  let remote = "";
  if (gh.hasToken()) {
    try {
      const rl = await gh.listGithubHistory();
      if (rl.length) {
        remote = "\n\n☁️ " + (ar ? "على GitHub (الأحدث أولاً):" : "GitHub-Verlauf (neueste zuerst):") + "\n" + rl.slice(0, 8).map((r) => `• ${new Date(r.ts).toLocaleString(ar ? "ar" : "de-DE")}`).join("\n");
      }
    } catch {
      remote = "\n\n☁️ " + (ar ? "السجل على GitHub غير متاح (توكن؟)" : "GitHub-Verlauf nicht abrufbar (Token?)");
    }
  }
  if (!local.length && !remote) return ar ? "لا نسخ محفوظة بعد – أول تعديل يبدأ السجل." : "Noch keine Versionen gespeichert – die erste Änderung startet den Verlauf.";
  return (ar ? "**سجل النسخ (محلي):**" : "**Versionen (lokal):**") + (lines ? "\n" + lines : "") + remote;
}

async function restoreVersion(text, lang) {
  const ar = lang === "ar";
  const s = normAll(text).toLowerCase();
  const local = gh.historyLocal();
  let target = null;
  const numM = s.match(/(?:version|نسخه|v)\s*#?\s*(\d+)/);
  if (numM) {
    target = local[Number(numM[1]) - 1] || null;
  } else if (/(vorherige|vorversion|eins zur|السابقه|آخر نسخه)/.test(s)) {
    target = local[1] || null;
  } else if (local.length) {
    target = local[0];
  }
  if (!target) {
    return { reply: ar ? "لا نسخ للاسترجاع. أرسل «سجل النسخ» لعرض ما موجود." : "Keine Version zum Wiederherstellen. »verlauf« zeigt die Liste." };
  }
  const applied = gh.restoreSnapshot(target.ts);
  const note = await backupNote(`Rollback: ${applied.label}`, lang);
  return {
    reply: (ar ? `↩ رجعت إلى نسخة: «${applied.label}»` : `↩ Zurückgesetzt auf Version: „${applied.label}“`) + note,
    reload: true
  };
}

function undoLast(ctx, lang) {
  const ar = lang === "ar";
  const entry = popUndo();
  if (!entry) return { reply: ar ? "لا شيء للتراجع." : "Nichts zum Rückgängigmachen – die letzten Änderungen sind schon weg." };
  switch (entry.kind) {
    case "price":
      savePriceOverrides(entry.data || {});
      if (entry.service) {
        ctx.updateService(entry.service.id, { hourly: entry.service.hourly, price_from: entry.service.price_from });
      }
      return { reply: ar ? "↩ تراجع عن تغيير السعر." : "↩ Preisänderung zurückgenommen – Seite lädt gleich neu.", reload: true };
    case "content":
      ctx.saveContent({ ...entry.data });
      return { reply: ar ? "↩ تراجع عن تعديل النص." : "↩ Textänderung zurückgenommen." };
    case "service":
      ctx.updateService(entry.id, entry.data);
      return { reply: ar ? "↩ رجعت بطاقة الخدمة." : "↩ Service-Karte zurückgesetzt." };
    case "service-create":
      ctx.removeService(entry.id);
      return { reply: ar ? "↩ أزلت الخدمة المضافة." : "↩ Neue Service-Karte wieder entfernt." };
    case "service-delete":
      ctx.addService(entry.data);
      return { reply: ar ? `↩ «${entry.data?.name}» عادت.` : `↩ „${entry.data?.name}“ ist wieder da.` };
    case "theme":
      saveThemeVars(entry.data ?? null);
      applyStoredTheme();
      return { reply: ar ? "↩ تراجع عن تغيير اللون – مرئي فوراً." : "↩ Farbänderung zurückgenommen – sofort sichtbar." };
    default:
      return { reply: ar ? "تراجع غير ممكن هنا." : "Rückgängig nicht möglich." };
  }
}

/* ---------- Fragen ---------- */

const SITE_URL = "https://zm-handwerk-und-montage.github.io/";

/** Erkennt App-/Installations-/PWA-Fragen (de + ar), bevor sie unbekannt durchfallen. */
function isAppQuestion(t, tb) {
  // »handynummer: 030…« / »setze telefon auf …« ist Kontakt-Änderung, keine App-Frage
  if (/^(?:tel\w*|handy(?:nummer)?|phone)\s*[:=]/.test(t)) return false;
  if (/^(?:setze|änder\w*|aender|update)\s+(?:das\s+|die\s+|den\s+)?(?:tel|handy|phone)/.test(t)) return false;
  if (/\b(?:telefonnummer|handynummer)\b/.test(t)) return false;
  return (
    /\bapp\b|\bpwa\b|\bapk|apps\b|download|herunterladen|runterladen|startbildschirm|homescreen|handy|smartphone|android|iphone|ios\b|play ?store|app ?store/.test(t) ||
    /(تطبيق|تحميل|تنزيل|نزل الموقع|حمل الموقع|ثبيت التطبيق|تنصيب التطبيق|اندرويد|ايفون|جوال|موبايل)/.test(tb)
  );
}

/** Antwort: Website als App auf Android/iPhone installieren (kein Store nötig). */
function appInstallReply(lang) {
  const ar = lang === "ar";
  if (ar) {
    return {
      reply: [
        "📲 موقع ZM تعمل كتطبيق حقيقي (PWA) – يُثبَّت من المتصفح مباشرة، من غير متجر وتحميل:",
        "",
        "**أندرويد (Chrome):**",
        "1. افتح هذا الرابط في كروم:\n   https://zm-handwerk-und-montage.github.io/",
        "2. قائمة ⋮ أعلى اليمين",
        "3. «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق»",
        "",
        "**آيفون (Safari):**",
        "1. افتح هذا الرابط في سفاري:\n   https://zm-handwerk-und-montage.github.io/",
        "2. أيقونة المشاركة ⬆️ بالأسفل في المنتصف",
        "3. «إضافة إلى الشاشة الرئيسية»",
        "",
        "بعدها يظهر شعار ZM على الشاشة الرئيسية ويفتح مثل أي تطبيق – ويعمل بدون إنترنت أيضاً."
      ].join("\n"),
      links: [
        { label: "🔗 افتح تطبيق ZM من الهاتف", url: SITE_URL },
        { label: "شرح Google: تثبيت تطبيقات الويب (أندرويد)", url: "https://support.google.com/chrome/answer/9658361?hl=ar&co=GENIE.Platform%3DAndroid" },
        { label: "شرح Apple: إضافة إلى الشاشة الرئيسية (آيفون)", url: "https://support.apple.com/ar-sa/guide/iphone/iph42fc2b143/ios" }
      ]
    };
  }
  return {
    reply: [
      "📲 Die ZM-Website ist eine echte App (PWA) – herunterladen geht direkt aus dem Browser, ganz ohne Store:",
      "",
      "**Android (Chrome):**",
      "1. Diesen Link in Chrome öffnen:\n   https://zm-handwerk-und-montage.github.io/",
      "2. Oben rechts ⋮ (drei Punkte)",
      "3. »Zum Startbildschirm hinzufügen« (bzw. »App installieren«)",
      "",
      "**iPhone (Safari):**",
      "1. Diesen Link in Safari öffnen:\n   https://zm-handwerk-und-montage.github.io/",
      "2. Unten mittig Teilen ⬆️",
      "3. »Zum Home-Bildschirm«",
      "",
      "Danach liegt das ZM-Icon auf dem Handy-Startbildschirm und die Seite öffnet sich wie eine App – mit Offline-Unterstützung."
    ].join("\n"),
    links: [
      { label: "🔗 ZM-App direkt öffnen", url: SITE_URL },
      { label: "Google-Hilfe: Web-App installieren (Android)", url: "https://support.google.com/chrome/answer/9658361?hl=de&co=GENIE.Platform%3DAndroid" },
      { label: "Apple-Hilfe: Zum Home-Bildschirm (iPhone)", url: "https://support.apple.com/de-de/guide/iphone/iph42fc2b143/ios" }
    ]
  };
}

/* ---------- Design/Farben ---------- */

// Kontext: Befehl redet über Aussehen/Design (de + ar)
const DESIGN_CTX_RE = /(hintergrund|farbe\w*|design|theme|aussehen|layout)/;
const DESIGN_CTX_AR_RE = /(خلفيه|لون|الالوان|منظر|تصميم|المظهر|الشكل)/;
const DARK_RE = /dunkel|dark|nachtmodus|black|schwarz|داكن|اسود|غامق/;
const CHANGE_RE = /\b(?:mache|mach|setz(e)?|wechsel|aender\w*|faerb\w*|kolor)/;
const DESIGN_RESET_RE = /(design|farben|farbe|theme|aussehen|farbwelt)[^%\d]{0,20}(zurueck|zurück|reset|standard|ursprunglich|ursprünglich|original\w*)|^(farben|design|theme)\s+(zurueck|zurück|reset)|zuruecksetzen|zurücksetzen/;
const DESIGN_RESET_AR_RE = /اعاده (الالوان|التصميم|اللون)|الالوان (العاديه|الاصليه)|التصميم الاصلي|تصميم عادي|اللون العادي/;

/** Befehl rund Hintergrund/Farbe/Design ausführen. Rückgabe: Antwort-Objekt oder null (kein Design-Befehl). */
async function designCommand(tb, lang) {
  const ar = lang === "ar";
  const color = findColorWord(tb);
  const darkWord = DARK_RE.test(tb);
  // Intent: Design-Wort ODER Farb-/Dunkel-Wort + Änderungs-Verb (»mache die Webseite blau«)
  const changeHint = CHANGE_RE.test(tb);
  const hasCtx = DESIGN_CTX_RE.test(tb) || DESIGN_CTX_AR_RE.test(tb) || ((color || darkWord) && changeHint);
  if (!hasCtx) return null;
  // »setze version 3 zurück« ist Rollback, nicht Design
  if (/version|نسخه/.test(tb)) return null;

  const isReset = DESIGN_RESET_RE.test(tb) || DESIGN_RESET_AR_RE.test(tb);
  // reines »dunkel« (ohne Farbnamen) = Nachtmodus mit warmer Grundfarbe
  const bareDark = !color && darkWord;

  if (isReset && !color && !bareDark) {
    pushUndo({ kind: "theme", data: getThemeVars() });
    clearTheme();
    const commit = await backupNote("Design zurückgesetzt (Gold/Beige)", lang);
    return {
      reply: (ar
        ? "↩ الألوان عادت إلى الأصل (الذهبي/البيج) – مرئي فوراً."
        : "↩ Farben wieder im Original (Gold/Beige) – sofort sichtbar.") + commit,
      undoable: true
    };
  }

  if (!color && !bareDark) {
    return {
      reply: ar
        ? "🎨 أسماء الألوان التي أعرفها: أخضر · أزرق · أحمر · برتقالي · أصفر · فيروزي · بنفسجي · وردي · رمادي · بني · أبيض – و«داكن» للوضع الليلي.\nمثال: «خلفية خضراء». للعودة: «إعادة التصميم»."
        : "🎨 Farben, die ich kenne: Grün · Blau · Rot · Orange · Gelb · Türkis · Lila · Rosa · Grau · Braun · Weiß – und »dunkel« für den Nachtmodus.\nBeispiel: »hintergrund grün« oder »mache die Webseite blau«. Zurück: »design zurück«."
    };
  }

  const entry = color || { hue: 26, sat: 18, label: "Dunkel (Nachtmodus)", labelAr: "داكن" };
  const variant = DARK_RE.test(tb) ? "dunkel" : "hell";
  const prior = getThemeVars();
  pushUndo({ kind: "theme", data: prior });
  applyPalette(entry, variant);
  const commit = await backupNote(`Design-Farbe: ${entry.label}${variant === "dunkel" ? " (dunkel)" : ""}`, lang);
  const label = ar ? entry.labelAr : entry.label;
  const suffix = variant === "dunkel" && !/dunkel/i.test(label) ? " (dunkel)" : "";
  return {
    reply: (ar
      ? `🎨 الخلفية الآن «${entry.labelAr}» – مرئي فوراً.${commit}\nخيارات: «خلفية زرقاء» · «إعادة التصميم» · «مساعدة»`
      : `🎨 Hintergrund ist jetzt ${label}${suffix} – sofort sichtbar. Bei dunkler Variante Richtung Nachtmodus.${commit}\nAlternativen: »hintergrund blau« · »design zurück« · »hilfe«`),
    undoable: true
  };
}

/* ---------- Auftrag posten, Preis & Materialliste (de + ar) ---------- */

const ORDER_KEY = "zmhw_last_order";
const AMZ = (q) => `https://www.amazon.de/s?k=${encodeURIComponent(q)}`;
const SHOP_DE = (q) => `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(q)}`;

function esc(s) {
  return String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function saveLastOrder(text) {
  try {
    localStorage.setItem(ORDER_KEY, String(text || ""));
  } catch {
    // ignore
  }
}

function getLastOrder() {
  try {
    return localStorage.getItem(ORDER_KEY) || "";
  } catch {
    return "";
  }
}

/** Jobs aus freiem Auftrags-Text: Leistungsbegriffe + Mengen (3 lfm, 2 h, 12 m² …). */
function parseOrderJobs(text) {
  const n = normAll(text);
  const hits = [];
  for (const alias of PRICE_ALIASES) {
    for (const p of alias.patterns) {
      const pn = norm(p);
      if (!pn) continue;
      let idx = 0;
      for (;;) {
        idx = n.indexOf(pn, idx);
        if (idx === -1) break;
        hits.push({ alias, pn, idx, end: idx + pn.length });
        idx += 1;
      }
    }
  }
  // Längste Begriffe zuerst – kürzere (z. B. »montage« in »kuechenmontage«) werden übersprungen
  hits.sort((a, b) => b.end - b.idx - (a.end - a.idx) || a.idx - b.idx);
  const used = [];
  const jobs = [];
  for (const h of hits) {
    if (used.some((u) => h.idx < u.end && h.end > u.idx)) continue;
    used.push(h);
    const window = n.slice(Math.max(0, h.idx - 22), h.end + 22);
    const numM = window.match(/(\d+(?:[.,]\d+)?)/);
    const qty = numM ? Math.max(0.25, parseFloat(String(numM[1]).replace(",", "."))) : 1;
    jobs.push({ itemId: h.alias.id, quantity: qty });
  }
  return jobs;
}

/** Druckansicht als HTML (im Chat → Button → Browser-Druckdialog → »Als PDF speichern«). */
function printHtml({ title, head, items, tip, buyHead, note }) {
  const rows = items
    .map((i, k) => {
      const buy = langIsAr ? SHOP_DE(i.name) : AMZ(i.name);
      return `<tr><td class="n">${k + 1}.</td><td>${esc(i.name)}</td><td class="ca">${esc(i.ca || "–")}</td><td class="link">${esc(buy)}</td></tr>`;
    })
    .join("");
  return [
    `<h1>${esc(title)}</h1>`,
    `<table><thead><tr><th></th><th>${esc(head.item)}</th><th>${esc(head.ca)}</th><th>${esc(head.buy)}</th></tr></thead><tbody>${rows}</tbody></table>`,
    tip ? `<p class="tip">💡 ${esc(tip)}</p>` : "",
    `<p class="meta">${esc(note)} · ${new Date().toLocaleString("de-DE")}</p>`
  ]
    .filter(Boolean)
    .join("\n");
}

let langIsAr = false; // wird vor printHtml gesetzt (keine Umparameterisierung alter Aufrufe)

/** Auftrags-Kalkulation als PDF + Chat-Antwort. */
function orderEstimateReply(orderText, lang) {
  const ar = lang === "ar";
  langIsAr = ar;
  const jobs = parseOrderJobs(orderText);
  if (!jobs.length) {
    return {
      reply: ar
        ? "Welche Leistung mit welcher Menge? Beispiel: «طلب: تركيب مطبخ 3 لفه، باقه توصيل، في فيدين» – ich rechne es direkt aus."
        : "Welche Leistung mit welcher Menge? Beispiel: »auftrag: küchenmontage 3 lfm, anschlusspaket, Wedding« – ich rechne es direkt aus."
    };
  }
  const rush = /eil|dringend|sofort|heute noch|عاجل|مستعجل/.test(normAll(orderText)) ? "eilig" : "normal";
  const est = calculateEstimate(jobs, { urgency: rush });
  const lines = est.breakdown.map((b) => `• ${b.item} = ${b.cost} €`);
  const title = ar ? "حساب الطلب" : "Kalkulation Auftrag";
  const note = ar ? "حساب غير ملزم – السعر النهائي بعد فحص الطلب" : "Unverbindliche Kalkulation nach der Preisliste · Festpreis nach kurzer Prüfung";
  const pdf = {
    title: `${title} – ZM`,
    html: printHtml({
      title: `${title} – ZM Handwerk & Montage`,
      head: { item: ar ? "البيان" : "Posten", ca: ar ? "الكميه/الوقت" : "Menge/Zeit", buy: ar ? "رابط الشراء" : "Kauflink" },
      items: est.breakdown.map((b) => ({ name: b.item, ca: b.hours ? `${b.hours} h` : "–" })),
      tip: null,
      note
    })
  };
  return {
    reply:
      (ar
        ? `📋 **حساب الطلب (غير ملزم):**\n${lines.join("\n")}\n\n⏱ الجهد: ${est.estimatedHours} h\n💰 المجموع: ${est.totalCost} €\n\n🛒 قائمة المواد: «مواد مطبخ» · PDF: زر في الأسفل.`
        : `📋 **Kalkulation des Auftrags (unverbindlich):**\n${lines.join("\n")}\n\n💰 Gesamt: ${est.totalCost} €\nAnfahrt kostenlos · Mindestbuchung ${RATES.minHours} h${rush === "eilig" ? " · Eilauftrag +20 %" : ""}${est.estimatedHours > 0 ? `\n⏱ Zeitaufwand ca. ${est.estimatedHours} h` : ""}\n\n🛒 Materialliste: »materialliste küche« · 📄 PDF: Button unten.`),
    pdf
  };
}

/** Zentrale Auftrags-/Material-/Video-/Bild-Branch. */
function orderBranch(text, tb, lang) {
  const ar = lang === "ar";

  /* Auftrag speichern: »auftrag: …« / «طلب: …» */
  const orderM = text.match(/^auftrags?\s*[:：]\s*(.+)$/i) || tb.match(/^طلب\s*[:：]\s*(.+)$/);
  if (orderM) {
    const body = orderM[1].trim();
    saveLastOrder(body);
    const est = parseOrderJobs(body);
    const preview = est.length
      ? (ar
        ? `\n\nErkannt: ${est.length} Positionen – «حساب السعر» أو زر 📄.`
        : `\n\nErkannt: ${est.length} Posten. »berechne preis« oder der 📄-Button rechnet es aus.`)
      : (ar
        ? `\n\nErkannt: ${est.length} Positionen – «حساب السعر» oder زر 📄.`
        : `\n\nErkannt: ${est.length} Posten. »berechne preis« rechnet es aus.`);
    return { reply: (ar ? `📝 الطلب محفوظ: «${body}»` : `📝 Auftrag gespeichert: „${body}“`) + preview };
  }

  /* Preis berechnen: »berechne (mir) den preis (des auftrags)« / «حساب السعر» / »kalkuliere« */
  if (
    /^(berechne|kalkulier)\b/.test(tb) ||
    /(preis des auftrags|auftragspreis|gesamtpreis)/.test(tb) ||
    /^حساب (السعر|الطلب)/.test(tb) ||
    /^(كم يكلف الطلب)/.test(tb)
  ) {
    const orderText = getLastOrder() || text;
    return orderEstimateReply(orderText, lang);
  }

  /* Materialliste mit Kauflinks: »materialliste küche« / «قائمة مواد المطبخ» */
  const listM = text.match(/^materialliste\s+(.+)$/i) || tb.match(/^قائمه? مواد\s+(.+)$/);
  if (listM) {
    const topic = findMaterialTopic(listM[1]);
    if (!topic) {
      return {
        reply: (ar ? "Thema unbekannt – fertige Listen habe ich für: " : "Thema unbekannt – fertige Listen habe ich für: ") +
          MATERIAL_KB.map((m) => (ar ? m.titleAr : m.title)).join(" · ")
      };
    }
    const items = (ar && topic.itemsAr ? topic.itemsAr : topic.items).map((i) => ({ name: i.name, ca: i.ca }));
    const tip = ar ? topic.tipAr : topic.tip;
    langIsAr = ar;
    const html = printHtml({
      title: `${ar ? "قائمة المواد" : "Materialliste"}: ${ar ? topic.titleAr : topic.title}`,
      head: { item: ar ? "الماده" : "Material", ca: ar ? "السعر التقريبي" : "ca. Preis", buy: ar ? "رابط الشراء" : "Kauflink" },
      items,
      tip,
      note: ar ? "قائمة مواد جاهزة للشراء – من مساعد ZM" : "Einkaufsliste – erstellt von der ZM Super-Assistentin"
    });
    return {
      reply:
        (ar ? `**قائمة المواد: ${topic.titleAr}**\n` : `**Materialliste: ${topic.title}**\n`) +
        items.map((i) => `• ${i.name}${i.ca ? ` – ca. ${i.ca}` : ""}`).join("\n") +
        (tip ? `\n\n💡 ${tip}` : "") +
        (ar ? "\n\n📄 الملف جاهز (زر في الأسفل) – الروابط مكتوبة بالداخل وقابلة للنسخ." : "\n\n📄 PDF ist fertig (Button unten) – Kauflinks stehen klickbar & kopierbar drin."),
      links: [{ label: ar ? "🛒 المهم في أمازون" : "🛒 Kern-Material bei Amazon", url: AMZ(items.slice(0, 3).map((i) => i.name.split("(")[0]).join(" ")) }],
      pdf: { title: `${ar ? "قائمة المواد" : "Materialliste"} – ZM`, html }
    };
  }

  /* Anleitungsvideos: »anleitungsvideos zum kleben von solarmodulen« / «فيديوهات تركيب …» */
  const vidM = text.match(/^(?:suche mir\s+|such mir\s+)?(?:anleitungs?videos?|videos?)\s+(?:zum|zu|über|ueber|für|von)\s+(.+)$/i) || tb.match(/^(?:فيديوهات|شرح فيديو)\s+(?:لـ|لت|ل)?\s*(.+)$/);
  if (vidM) {
    const q = vidM[1].trim();
    return {
      reply: ar
        ? `🎬 أفضل فيديوهات لـ «${q}» – هذه روابط مباشرة:`
        : `🎬 Anleitungsvideos für „${q}“ – direkt hier:`,
      links: [
        { label: ar ? `▶ YouTube: ${q.slice(0, 32)}` : `▶ YouTube: ${q.slice(0, 32)}`, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}` },
        { label: ar ? "🔎 Google-Videos" : "🔎 Google-Videos", url: `https://www.google.com/search?tbm=vid&q=${encodeURIComponent(q)}` },
        { label: ar ? "📖 Wikipedia dazu" : "📖 Wikipedia dazu", url: `https://de.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}` }
      ]
    };
  }

  /* Bildersuche: »bildersuche küchenspiegel« / «بحث صور …» */
  const imgM = text.match(/^(?:bildersuche|suche bilder|bilder zu|bild such\w*)\s*(?:nach|zu|von|für)?\s*(.+)$/i) || tb.match(/^(?:بحث صور|صور)\s+(.+)$/);
  if (imgM) {
    const q = imgM[1].trim();
    return {
      reply: ar ? `🖼 صور لـ «${q}»:` : `🖼 Bilder für „${q}“:`,
      links: [
        { label: ar ? "Google-Bilder" : "🖼 Google-Bilder", url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}` },
        { label: ar ? "Bing-Bilder" : "🖼 Bing-Bilder", url: `https://www.bing.com/images/search?q=${encodeURIComponent(q)}` },
        { label: ar ? "DuckDuckGo-Bilder" : "🖼 DuckDuckGo-Bilder", url: `https://duckduckgo.com/?q=${encodeURIComponent(q)}&iax=images&ia=images` }
      ]
    };
  }

  return null;
}

/* ---------- Reiter öffnen (de + ar) ---------- */

function panelBranch(text, tb, lang) {
  const ar = lang === "ar";
  const triggerM = text.match(/^(?:oeffne|öffne|mach auf|zeig mir)\s+(.+)$/i) || tb.match(/^(?:افتح|اعرض)\s+(.+)$/);
  if (!triggerM) return null;
  const rest = norm(triggerM[1]);
  let panel = null;
  if (/(termin|kalender)/.test(rest) || /موعد|المواعيد/.test(triggerM[1])) panel = "termine";
  else if (/(bewertung|review)/.test(rest) || /تقييم/.test(triggerM[1])) panel = "bewertungen";
  else if (/teilen|share/.test(rest) || /مشاركه|المشاركه/.test(triggerM[1])) panel = "teilen";
  else if (/passwort/.test(rest) || /كلمه (السر|المرور)/.test(triggerM[1])) panel = "passwort";
  if (!panel) return null;
  return {
    reply: ar ? "📂 القسم مفتوح – يمكنك التحكم فيه مباشرة." : `📂 Reiter geöffnet – hier steuerst du es direkt.`,
    openPanel: panel
  };
}

/** Freie Nachricht, die wie eine Frage klingt (de + ar) → Such statt „nicht verstanden“ */
function looksLikeQuestion(text, t, tb) {
  if (/[?؟]/.test(text)) return true;
  return (
    /^(wie|was|wo\b|wohin|woher|wann|wer|warum|wieso|weshalb|wozu|welche|welcher|welches|kannst du|kann ich|gibt es|darf ich|gib mir)/.test(t) ||
    /^(wie viel|wie viele|wie hoch|wie lange|wie viel kostet)/.test(t) ||
    /^(هل|كيف|ماذا|ما هو|ما هي|وين|اين|متى|ليش|لماذا|من هو|من هي|كم)/.test(tb)
  );
}

function answerQuestion(t, tb, lang, ctx) {
  const ar = lang === "ar";
  // »Wie viel kostet …?« / «كم سعر …» → Preis der genannten Leistung (nur echte Fragen, ohne Zahlenwert)
  if (/(kosten|kostet|wie viel|wie teuer)/.test(t) || /(كم سعر|كم ثمن|بكم |كم يكلف)/.test(tb)) {
    const q = ar ? tb : t;
    if (!/\d/.test(q)) {
      const alias = findPriceAlias(q);
      if (alias) {
        const item = PRICE_ITEMS.find((x) => x.id === alias.id);
        if (item) {
          return (
            `${item.name}: ${item.price} ${UNIT_SHORT[item.type]}` +
            (ar
              ? ` – لتغييره أرسل مثلاً «سعر ${item.name} 80». القائمة الكاملة: «اسعار».`
              : ` – ändern mit »setze ${item.id} auf 80«. Gesamte Preisliste: »preise«.`)
          );
        }
      }
      return null; // unbekanntes Thema → fällt in den Such-Links-Fallback
    }
  }
  if (t.includes("preise") || t.includes("preisliste") || /^(اسعار|الاسعار)/.test(tb)) {
    const rows = PRICE_ITEMS.map((i) => `• ${i.name}: ${i.price} ${UNIT_SHORT[i.type]}`).join("\n");
    return (ar ? "**الأسعار الحالية:**\n" : "Aktuelle Preise:\n") + rows + "\n(Anfahrt kostenlos · Mindestbuchung 1 h · danach 15-Minuten-Takt)";
  }
  if (t.includes("service") || t.includes("leistungen") || /^(الخدمات)/.test(tb)) {
    const rows = ctx.services.map((s, i) => `${i + 1}. ${s.name} (${s.price_from || "ohne Preisangabe"})`).join("\n");
    return (ar ? "**بطاقات الخدمات:**\n" : "Aktuelle Service-Karten:\n") + rows;
  }
  const clean = String(t)
    .replace(/^(was|wie)\s+ist\s+(?:die\s+|der\s+|das\s+)?/, "")
    .replace(/^(zeig(?:e)?\s+(?:mir\s+)?(?:die|der|das)?\s*)?/, "")
    .replace(/\?+$/, "");
  const f = findField(clean);
  if (f) {
    const val = ctx.content[f.field];
    if (f.field === "phone") {
      return ar ? `رقم الهاتف: ${val || "–"}` : `Telefonnummer: ${val || "–"} (Anruf-Link: tel:${String(val || "").replace(/\s/g, "")})`;
    }
    return `${ar ? f.labelAr : f.label}: ${val || "–"}`;
  }
  if (t.includes("mindest") || t.includes("anfahrt")) {
    return `Mindestbuchung ${RATES.minHours} h, danach je angefangene ${RATES.roundMinutes} min · Eilauftrag +${Math.round((RATES.rushFactor - 1) * 100)} % · Anfahrt kostenlos.`;
  }
  return null;
}

/* ---------- Auftrag erklären ---------- */

function explainOrder(text, lang) {
  const rest = String(text)
    .replace(/^(erklär(?:e)?|details zu|einzelheiten zu|zeig (?:den )?(?:auftrag|termin)|was ist mit|اشرح|وضح|تفاصيل الطلب|اعرض الطلب)\s*/i, "")
    .replace(/\?+$/, "")
    .trim();
  const hits = findBookings(rest, { fromYmd: "0000-00-00" });
  if (!hits.length) {
    return { reply: (lang === "ar" ? "لم أجد طلباً بهذا الاسم. القائمة:\n" : "Kein Auftrag dazu gefunden. Liste:\n") + listTermineText(lang, rest) };
  }
  if (hits.length > 1) {
    const sorted = [...hits].sort((a, b) => String(b.created_date).localeCompare(String(a.created_date)));
    const newest = sorted[0];
    const older = sorted.slice(1, 5);
    const head = lang === "ar" ? `وجدت ${hits.length} مطابقة – أعرض الأحدث:` : `${hits.length} Treffer – ich zeige den neuesten:`;
    const options = older.length
      ? "\n\n" + (lang === "ar" ? "عبر الاسم أو التاريخ بدقة:" : "Präziser (Name oder Datum):") + "\n" + older.map((b) => `• ${b.name} · ${b.appointment_date} ${b.appointment_time}`).join("\n")
      : "";
    return { reply: head + "\n\n" + describeBookingText(newest, lang) + options };
  }
  return { reply: describeBookingText(hits[0], lang) };
}

/* ---------- Wikipedia ---------- */

async function wikiAnswer(query, lang) {
  const ar = lang === "ar";
  if (!query || !query.trim()) {
    return { reply: ar ? "عن أي موضوع أبحث في ويكيبيديا؟ مثال: «ويكي عزل الأسطح»." : "Wonach soll ich recherchieren? Z. B. »wiki was ist eloxal«." };
  }
  try {
    const hits = await wikiSearch(query);
    if (!hits.length) {
      return {
        reply: ar ? "لا نتائج في ويكيبيديا – جرّب Google:" : "Keine Wikipedia-Treffer – direkt googeln:",
        links: buildSearchLinks(query, lang)
      };
    }
    const lines = hits
      .map((h) => `🔍 ${h.title}: ${h.snippet.slice(0, 120)}${h.snippet.length > 120 ? "…" : ""}`)
      .join("\n\n");
    return { reply: lines, links: hits.slice(0, 3).map((h) => ({ label: `Wikipedia: ${h.title}`, url: h.url })) };
  } catch (err) {
    return { reply: (ar ? "تعذر الوصول لويكيبيديا (اتصال؟) " : "Wikipedia nicht erreichbar (Netz?) ") + `(${err.message})` };
  }
}

/* ---------- Site-ändernde Kommandos (mit Backup) ---------- */

function findField(target) {
  const n = norm(normAr(toWesternDigits(target)));
  if (!n) return null;
  for (const f of FIELDS) {
    for (const p of f.patterns) {
      const pn = norm(p);
      if (n === pn || n.includes(pn) || pn.includes(n)) return f;
    }
  }
  return null;
}

async function setSiteField(f, value, ctx, lang) {
  const ar = lang === "ar";
  if (f.field === "hero_image") {
    return { reply: ar ? "الشعار أو الصورة تُرفع عبر رمز القلم في الصفحة – لا أستطيع استقبال ملفات." : "Das Logo/Bild bitte per Stift-Symbol am Hero hochladen – Dateien kann ich nicht annehmen." };
  }
  if (f.field === "email" && !value.includes("@")) {
    return { reply: ar ? "هذا لا يبدو بريداً إلكترونياً (علامة @ مفقودة). مثال: «البريد: name@domain.de»." : "Das sieht nicht nach einer E-Mail-Adresse aus (»@« fehlt). Bitte nochmal: »email: name@domain.de«." };
  }
  pushUndo({ kind: "content", data: { ...ctx.content } });
  const prepared = MULTILINE_FIELDS.includes(f.field) ? value.replace(/\\n/g, "\n") : value.replace(/\s+/g, " ");
  ctx.saveContent({ [f.field]: prepared });
  const label = ar ? f.labelAr : f.label;
  const preview = prepared.length > 90 ? prepared.slice(0, 90) + "…" : prepared;
  const commit = await backupNote(`${label} aktualisiert`, lang);
  return {
    reply: `${ar ? `✔ ${label} حُدّث: «${preview}»` : `✔ ${label} aktualisiert: „${preview}“`}${commit}`,
    undoable: true
  };
}

function findServiceInCtx(query, services) {
  const n = norm(query);
  return (
    services.find((s) => norm(s.name).includes(n) || n.includes(norm(s.name))) ||
    services.find((s) => norm(s.name).split(/[\s,&]+/).some((w) => w.length > 3 && n.includes(w)))
  );
}

function parseServiceCommand(text) {
  const m =
    text.match(/^service\s+(.+?)\s+(?:beschreibung|text|desc)\s*(?:zu|auf|=|:)\s*(.+)$/i) ||
    text.match(/^service\s+(.+?)\s+(?:name|titel)\s*(?:zu|auf|=|:)\s*(.+)$/i) ||
    text.match(/^service\s+(.+?)\s+(?:hinweis|notiz|preis-hinweis)\s*(?:zu|auf|=|:)\s*(.+)$/i) ||
    text.match(/^وصف\s+(?:خدمة\s+)?(.+?)\s*(?:=|:)\s*(.+)$/) ||
    text.match(/^service\s+(.+?)\s+(?:preis|preisanzeige)\s*(?:zu|auf|=|:)\s*(.+)$/i);
  if (!m) return null;
  const fieldWord = (m[0].toLowerCase().match(/beschreibung|text|desc|name|titel|hinweis|notiz|preis|preisanzeige/) || ["beschreibung"])[0];
  const field =
    ["beschreibung", "text", "desc"].includes(fieldWord) ? "desc" :
    ["name", "titel"].includes(fieldWord) ? "name" :
    ["hinweis", "notiz", "preis-hinweis"].includes(fieldWord) ? "price_note" : "price_from";
  return { query: m[1], field, value: m[2].trim() };
}

async function updateServiceField(svc, ctx, lang) {
  const ar = lang === "ar";
  const s = findServiceInCtx(svc.query, ctx.services);
  if (!s) {
    const list = ctx.services.map((x) => x.name).join(", ");
    return { reply: ar ? `لا توجد بطاقة بهذا الاسم. الموجودة: ${list}.` : `Keine Service-Karte gefunden für „${svc.query}“. Vorhandene: ${list}.` };
  }
  pushUndo({ kind: "service", id: s.id, data: { ...s } });
  ctx.updateService(s.id, { [svc.field]: svc.value });
  const labels = { desc: ["Beschreibung", "الوصف"], name: ["Name", "الاسم"], price_note: ["Hinweis", "الملاحظة"], price_from: ["Preisanzeige", "عرض السعر"] };
  const label = ar ? labels[svc.field][1] : labels[svc.field][0];
  const commit = await backupNote(`${label} Service „${s.name}“`, lang);
  return {
    reply: `${ar ? `✔ ${label} لبطاقة «${s.name}»: «${String(svc.value).slice(0, 80)}»` : `✔ ${label} von „${s.name}“ aktualisiert.`}${commit}`,
    undoable: true
  };
}

async function addService(name, desc, ctx, lang) {
  const ar = lang === "ar";
  if (!name) {
    return { reply: ar ? "اكتب اسم الخدمة: «أضف خدمة ترميم الحمام»." : "Bitte einen Namen nennen: »füge service Badsanierung hinzu«." };
  }
  if (findServiceInCtx(name, ctx.services)) {
    return {
      reply: ar ? `«${name}» موجودة. للتعديل مثلاً: «وصف خدمة ${name}: النص».` : `„${name}“ gibt es schon. Soll etwas geändert werden? Z. B. »service ${name} beschreibung zu …«`
    };
  }
  pushUndo({ kind: "service-create", id: null, name });
  const created = ctx.addService({ name, desc: desc || "", price_from: "", price_note: "" });
  try {
    const list = JSON.parse(localStorage.getItem(UNDO_KEY) || "[]");
    if (list.length && list[list.length - 1].kind === "service-create") list[list.length - 1].id = created.id;
    localStorage.setItem(UNDO_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
  const commit = await backupNote(`Service hinzugefügt: ${name}`, lang);
  return {
    reply: ar
      ? `✔ أضفت خدمة «${name}»${desc ? " مع وصف" : ""}.${commit}`
      : `✔ Service-Karte „${name}“ hinzugefügt${desc ? " mit Beschreibung" : ""}.${commit}`,
    undoable: true
  };
}

async function deleteServiceByName(query, ctx, lang) {
  const ar = lang === "ar";
  const s = findServiceInCtx(query, ctx.services);
  if (!s) {
    return { reply: ar ? `لا توجد بطاقة بهذا الاسم: «${query}».` : `Keine Service-Karte gefunden für „${query}“.` };
  }
  pushUndo({ kind: "service-delete", data: { ...s } });
  ctx.removeService(s.id);
  const commit = await backupNote(`Service entfernt: ${s.name}`, lang);
  return {
    reply: ar ? `✔ حُذفت بطاقة «${s.name}». «تراجع» تعيدها.${commit}` : `✔ Service-Karte „${s.name}“ entfernt. »rückgängig« holt sie zurück.${commit}`,
    undoable: true
  };
}

/* ---------- Preise ---------- */

function findPriceAlias(target) {
  const n = norm(normAr(toWesternDigits(target)));
  for (const a of PRICE_ALIASES) {
    for (const p of a.patterns) {
      const pn = norm(p);
      if (n === pn || n.includes(pn) || pn.includes(n)) return a;
    }
  }
  return null;
}

function parseNumberLoose(s) {
  const m = String(s).match(/(\d+(?:[.,]\d+)?)/);
  if (!m) return null;
  const n = Number(m[1].replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
}

function parsePriceCommand(text) {
  const tbb = norm(normAr(toWesternDigits(text)));
  const hasNumber = /(\d+(?:[.,]\d+)?)/.test(tbb);
  if (!hasNumber) return null;
  for (const a of PRICE_ALIASES) {
    for (const p of a.patterns) {
      const pn = norm(p);
      const idx = tbb.indexOf(pn);
      if (idx !== -1) {
        const around = tbb.slice(Math.max(0, idx - 20), idx + pn.length + 25);
        const n = parseNumberLoose(around);
        if (n) return { id: a.id, value: n };
      }
    }
  }
  return null;
}

async function setPrice(id, value, ctx, lang) {
  const ar = lang === "ar";
  const item = PRICE_ITEMS.find((x) => x.id === id);
  if (!item) {
    return { reply: ar ? "لا أعرف هذه الوحدة – أرسل «الأسعار» لعرض الجميع." : "Diese Leistung kenne ich nicht – »zeig preise« zeigt alle." };
  }
  const price = Math.round(value * 100) / 100;
  const serviceName = SERVICE_PRICE_MAP[id];
  const svcPrev = serviceName ? ctx.services.find((x) => x.name === serviceName) : null;
  pushUndo({
    kind: "price",
    data: loadPriceOverrides(),
    service: svcPrev ? { id: svcPrev.id, hourly: svcPrev.hourly, price_from: svcPrev.price_from } : null
  });
  const ov = loadPriceOverrides();
  ov[id] = price;
  savePriceOverrides(ov);
  if (serviceName && svcPrev) {
    ctx.updateService(svcPrev.id, { hourly: price, price_from: `${price} €/h` });
  }
  const commit = await backupNote(`Preis ${item.name} → ${price} ${UNIT_SHORT[item.type]}`, lang);
  return {
    reply: ar
      ? `✔ ${item.name} → ${price} ${UNIT_SHORT[item.type]}. الحاسبة والطلبات ستستخدم السعر الجديد، والصفحة تعيد التحميل خلال لحظات.${commit}`
      : `✔ ${item.name} → ${price} ${UNIT_SHORT[item.type]}. Rechner & Buchungen nutzen den neuen Wert, die Seite lädt gleich neu.\nHinweis: Falls der statische Preislisten-Text abweicht, bitte per Stift-Symbol angleichen.${commit}`,
    reload: true
  };
}
