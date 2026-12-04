// Interview-Katalog des Preis-Assistenten: serviceabhängige Rückfragen, die
// automatisch in kalkulierbare Aufträge übersetzt werden (buildJobsForService).
// Rein lokale Regel-Logik – kein Server, keine KI-API (Projekt bleibt statisch).
//
// Fragetypen:
//  - "choice":  Einwahl aus Optionen (Option kann Aufwand/Zusatzleistung tragen)
//  - "number":  Zahleneingabe (Stück, lfm, m², Minuten, Stunden …)
//  - "yesno":   Ja/Nein (verändert Aufwand oder fügt Leistung hinzu)
//  - "text":    freies Feld (Fließtext für den Betrieb)
import { PRICE_ITEMS, UNIT_LABEL } from "@/lib/pricing";

const CHOICE = (id, question, options, extra = {}) => ({ id, type: "choice", question, options, ...extra });
const NUMBER = (id, question, unit, min, max, def, hint = "") => ({ id, type: "number", question, unit, min, max, def, hint });
const YESNO = (id, question, yesText, noText, extra = {}) => ({ id, type: "yesno", question, yesText, noText, ...extra });

export const INTERVIEWS = {
  montage: [
    CHOICE("art", "Was soll montiert werden?", [
      { label: "Hängeschrank", hours: 1.5 },
      { label: "Boden-/Hochschrank", hours: 2 },
      { label: "Regal / Bord", hours: 1 },
      { label: "TV an Wandhalterung", hours: 1 },
      { label: "Spiegel / Bild / Gardinenstange", hours: 0.5 },
      { label: "Sonstiges", hours: 1 }
    ]),
    NUMBER("anzahl", "Wie viele Stück?", "Stück", 1, 50, 1, "Die Zeit rechnet der Assistent automatisch hoch."),
    YESNO("zweit", "Ist das Stück sehr schwer oder breiter als 120 cm?", "Ja – zweite Person nötig", "Nein")
  ],

  hausmeister: [
    CHOICE("art", "Welche Kleinreparatur ist es?", [
      { label: "Allgemeine Kleinreparatur", hours: 1 },
      { label: "Silikon-/Dichtungsarbeiten", hours: 1.5 },
      { label: "Tür / Schloss / Beschlag", hours: 1 },
      { label: "Möbel reparieren / justieren", hours: 1.5 },
      { label: "Leuchtmittel / Halterungen", hours: 0.5 },
      { label: "Sonstiges", hours: 1 }
    ]),
    NUMBER("anzahl", "Wie viele Stellen / Stück?", "Stück", 1, 30, 1)
  ],

  maler: [
    NUMBER("flaeche", "Wie groß ist die Fläche (Wand + Decke)?", "m²", 1, 500, 20, "Richtwert: Streichen ≈ 10 m² pro Stunde."),
    YESNO("spachteln", "Müssen Risse/Löcher vorher gespachtelt werden?", "Ja – Vorbereitung nötig", "Nein, Untergrund in Ordnung")
  ],

  kueche: [
    NUMBER("lfm", "Wie lang ist die Küchenzeile?", "lfm", 1, 20, 3, "Einfach mit Zollstock entlang der Unterschränke messen."),
    YESNO("anschluss", "Sollen Wasser- und Elektroanschlüsse angeschlossen werden?", "Ja – Anschlusspaket +100 €", "Nein, Anschlüsse sind fertig"),
    CHOICE("alt", "Gibt es eine Altküche?", [
      { label: "Nein / bleibt stehen" },
      { label: "Ja – abbauen + entsorgen (+120 €/lfm)", item: "altkueche" }
    ]),
    CHOICE("platte", "Wird eine neue Arbeitsplatte benötigt?", [
      { label: "Nein, vorhandene bleibt" },
      { label: "HPL/Laminat – 80 €/lfm", item: "platte-hpl" },
      { label: "Massivholz – 120 €/lfm", item: "platte-holz" }
    ])
  ],

  elektro: [
    CHOICE("art", "Welche Elektroarbeit ist es?", [
      { label: "Lampe / Leuchte montieren", hoursPer: 0.5 },
      { label: "Steckdose / Schalter tauschen", hoursPer: 0.5 },
      { label: "Zusätzliche Dose setzen", hoursPer: 1.5 },
      { label: "Neue Leitung verlegen", hoursPer: 2 },
      { label: "Sonstiges", hoursPer: 1 }
    ]),
    NUMBER("anzahl", "Wie viele Stellen?", "Stück", 1, 30, 1)
  ],

  waschmaschine: [
    CHOICE("art", "Um welche Art Gerät handelt es sich?", [
      { label: "Freistehend aufstellen + anschließen (80 €)", item: "waschmaschine" },
      { label: "Ein-/Unterbaugerät (100 €)", item: "waschmaschine-ub" }
    ])
  ],

  geschirrspueler: [
    CHOICE("art", "Um welche Art Gerät handelt es sich?", [
      { label: "Freistehend anschließen (80 €)", item: "geschirrspueler" },
      { label: "Ein-/Unterbaugerät (100 €)", item: "geschirrspueler-ub" }
    ])
  ],

  herd: [
    YESNO("dose", "Ist eine passende Herd-Dose (400 V) vorhanden?", "Ja, Dose vorhanden", "Nein / unbekannt – bitte prüfen", { note: "Herd-Dose bitte vorher prüfen – ohne Dose Zusatzaufwand." })
  ],

  sicherheit: [
    CHOICE("art", "Was soll installiert werden?", [
      { label: "Rauchwarnmelder", hoursPer: 0.25 },
      { label: "Video-/Tüklingel", hoursPer: 1.5 },
      { label: "Alarmanlage montieren", hoursPer: 3 },
      { label: "Kamera-/Überwachungssystem", hoursPer: 2.5 }
    ]),
    NUMBER("anzahl", "Wie viele Stück / Geräte?", "Stück", 1, 30, 1)
  ],

  "zaun-abbau": [
    NUMBER("lfm", "Wie lang ist der Zaun?", "lfm", 1, 100, 5, "40 €/lfm inkl. Entsorgung.")
  ],

  "zaun-bau": [
    NUMBER("lfm", "Welche Zaunlänge soll gebaut werden?", "lfm", 1, 100, 5, "≈ 45 min je lfm · Material extra."),
    CHOICE("material", "Wer stellt das Material?", [
      { label: "Ich selbst (Kunde)" },
      { label: "Bitte mitliefern / beschaffen" }
    ])
  ],

  boden: [
    NUMBER("flaeche", "Wie groß ist die Fläche?", "m²", 1, 500, 20),
    CHOICE("belag", "Welcher Belag soll aufgenommen werden?", [
      { label: "Teppichboden (8 €/m²)", unitPrice: 8 },
      { label: "PVC / Vinyl (9 €/m²)", unitPrice: 9 },
      { label: "Laminat / Parkett schwimmend (10 €/m²)", unitPrice: 10 },
      { label: "Parkett vernagelt (14 €/m²)", unitPrice: 14 },
      { label: "Fliesen / Platten (16 €/m²)", unitPrice: 16 }
    ], { note: "Preis je Belag („ab 8 €/m²“ der Preisliste)." })
  ],

  besichtigung: [
    NUMBER("minuten", "Wie lange wird die Besichtigung voraussichtlich dauern?", "Minuten", 10, 180, 30, "50 € bis 30 min · jede weitere 10 min +5 €.")
  ],

  sonstiges: [
    TEXT_WAS(),
    NUMBER("stunden", "Zeitaufwand (geschätzt)?", "Stunden", 0.5, 12, 1, "Ungewiss? Nach Veröffentlichtem Tarif 70 €/h – tatsächlich wird 15-Minuten-taktgerecht abgerechnet.")
  ]
};

// Hilfs-Frage (freiwilliger Text) für "sonstiges"
function TEXT_WAS() {
  return { id: "was", type: "text", question: "Was genau soll gemacht werden? (kurz beschreiben)", optional: true };
}

// Fotowünsche je Leistung – der Assistent "fordert" sie an.
export const PHOTO_HINTS = {
  kueche: "Gesamtansicht der Küchenzeile + Nahbild von Spüle/Anschlüssen",
  "kueche-anschluss": "Nahbild der Anschlüsse (Spüle, Dosen, Ventile)",
  maler: "Wände im Tageslicht + Nahaufnahme von Rissen/Löchern",
  boden: "Raumübersicht + Nahbild vom Belag/Rand",
  "zaun-abbau": "Zaunverlauf von der Seite",
  "zaun-bau": "Grundstücksgrenze/Untergrund",
  elektro: "Installationsort (z. B. Sicherungskasten, Decke)",
  montage: "Das Möbelstück + die Montagefläche (Wand)",
  hausmeister: "Die betroffene Stelle (Nahbild + Übersicht)",
  besichtigung: "Übersicht des Auftragsorts",
  default: "Gesamtansicht + ein Detailbild"
};

/** Standardantworten, damit der Live-Preis sofort einen Sinn ergibt. */
export function defaultAnswers(itemId) {
  const qs = INTERVIEWS[itemId];
  const ans = {};
  if (!qs) {
    ans.qty = 1;
    return ans;
  }
  for (const q of qs) {
    if (q.type === "choice") ans[q.id] = q.options[0];
    else if (q.type === "number") ans[q.id] = q.def;
    else if (q.type === "yesno") ans[q.id] = false;
    else if (q.type === "text") ans[q.id] = "";
  }
  return ans;
}

/** Fallback-Frage für Leistungen ohne eigenes Interview (Mengen-Eingabe). */
export function fallbackQuestion(itemId) {
  const item = PRICE_BY_ID(itemId);
  const unit = item ? UNIT_LABEL[item.type] : "Stück";
  return {
    id: "qty",
    type: "number",
    question: item ? `Menge angeben (${unit})` : "Menge angeben",
    unit,
    min: item && item.type === "inspection" ? 10 : item && item.type === "hourly" ? 0.5 : 1,
    max: 1000,
    def: item && item.type === "inspection" ? 30 : 1,
    hint: item ? item.hint : ""
  };
}

/**
 * Übersetzt Antworten eines Services in kalkulierbare Aufträge.
 * Rückgabe: { jobs: [{ itemId, quantity, description?, unitPrice?, unitNote? }], notes: string[], summary: string }
 */
export function buildJobsForService(itemId, ans = {}) {
  const jobs = [];
  const notes = [];
  const item = PRICE_BY_ID(itemId);
  const name = item ? item.name : "Auftrag";
  const num = (id, fb) => Number(ans[id]) || fb;
  const push = (id, qty, desc, extra = {}) => jobs.push({ itemId: id, quantity: qty, description: desc, ...extra });

  const qs = INTERVIEWS[itemId];
  if (!qs) {
    // Fallback: reine Mengen-Eingabe
    push(itemId, num("qty", 1), "");
    return { jobs, notes, summary: name };
  }

  let summaryParts = [];

  switch (itemId) {
    case "montage": {
      const art = ans.art || qs[0].options[0];
      const anzahl = Math.max(1, Math.round(num("anzahl", 1)));
      const zweit = !!ans.zweit;
      const hours = art.hours * anzahl * (zweit ? 1.5 : 1);
      push("montage", hours, `${art.label} × ${anzahl}${zweit ? " · zweite Person" : ""}`);
      summaryParts.push(`${art.label} × ${anzahl}${zweit ? ", zweite Person nötig" : ""}`);
      if (zweit) notes.push("Zweite Person eingeplant (+50 % Zeit).");
      break;
    }
    case "hausmeister": {
      const art = ans.art || qs[0].options[0];
      const anzahl = Math.max(1, Math.round(num("anzahl", 1)));
      push("hausmeister", art.hours * anzahl, `${art.label} × ${anzahl}`);
      summaryParts.push(`${art.label} × ${anzahl}`);
      break;
    }
    case "maler": {
      const flaeche = num("flaeche", 20);
      const spachteln = !!ans.spachteln;
      const hours = Math.max(1, (flaeche / 10) * (spachteln ? 1.3 : 1));
      push("maler", hours, `${flaeche} m²${spachteln ? " · inkl. Spachtel-Vorbereitung" : " · Raufaser inklusive"}`);
      summaryParts.push(`${flaeche} m² streichen${spachteln ? ", Vorbereitung nötig" : ""}`);
      break;
    }
    case "kueche": {
      const lfm = num("lfm", 3);
      push("kueche", lfm, `${lfm} lfm Küchenzeile`);
      summaryParts.push(`${lfm} lfm Küchenmontage`);
      if (ans.anschluss) {
        push("kueche-anschluss", 1, "Wasser + Elektro");
        summaryParts.push("Anschlusspaket Wasser + Elektro");
      }
      const alt = ans.alt || {};
      if (alt.item) {
        push(alt.item, lfm, `Altküche ${lfm} lfm`);
        summaryParts.push("Altküche ab+entsorgen");
      }
      const platte = ans.platte || {};
      if (platte.item) {
        push(platte.item, lfm, `Neue Platte ${lfm} lfm`);
        summaryParts.push(`Neue Arbeitsplatte (${platte.label})`);
      }
      break;
    }
    case "elektro": {
      const art = ans.art || qs[0].options[0];
      const anzahl = Math.max(1, Math.round(num("anzahl", 1)));
      push("elektro", art.hoursPer * anzahl, `${art.label} × ${anzahl}`);
      summaryParts.push(`${art.label} × ${anzahl}`);
      break;
    }
    case "waschmaschine":
    case "geschirrspueler": {
      const art = ans.art || qs[0].options[0];
      push(art.item || itemId, 1, art.label);
      summaryParts.push(`${name}: ${art.label}`);
      break;
    }
    case "herd": {
      push("herd", 1, ans.dose ? "Herd-Dose vorhanden" : "Dose unklar – bitte prüfen");
      summaryParts.push("Elektroherd anschließen" + (ans.dose ? " (Dose vorhanden)" : " (Dose unklar)"));
      if (!ans.dose) notes.push("Herd-Dose fehlt/unbekannt – bitte vorab klären.");
      break;
    }
    case "sicherheit": {
      const art = ans.art || qs[0].options[0];
      const anzahl = Math.max(1, Math.round(num("anzahl", 1)));
      push("sicherheit", art.hoursPer * anzahl, `${art.label} × ${anzahl}`);
      summaryParts.push(`${art.label} × ${anzahl}`);
      break;
    }
    case "zaun-abbau": {
      const lfm = num("lfm", 5);
      push("zaun-abbau", lfm, `${lfm} lfm inkl. Entsorgung`);
      summaryParts.push(`${lfm} lfm Zaun abbauen`);
      break;
    }
    case "zaun-bau": {
      const lfm = num("lfm", 5);
      push("zaun-bau", lfm * 0.75, `${lfm} lfm aufbauen${ans.material?.label?.startsWith("Bitte") ? " · Material zu liefern" : " · Material vom Kunden"}`);
      summaryParts.push(`${lfm} lfm Zaun bauen${ans.material?.label?.startsWith("Bitte") ? ", Material zu liefern" : ""}`);
      if (ans.material?.label?.startsWith("Bitte")) notes.push("Material muss beschafft werden – Aufschlag nach Verbrauch.");
      break;
    }
    case "boden": {
      const flaeche = num("flaeche", 20);
      const belag = ans.belag || qs[1].options[0];
      push("boden", flaeche, `Belag: ${belag.label}`, { unitPrice: belag.unitPrice, unitNote: `Belag ${belag.label.split(" (")[0]}` });
      summaryParts.push(`${flaeche} m² Bodenrückbau (${belag.label})`);
      break;
    }
    case "besichtigung": {
      const minuten = num("minuten", 30);
      push("besichtigung", minuten, `${minuten} min`);
      summaryParts.push(`Besichtigung ~${minuten} min`);
      break;
    }
    case "sonstiges": {
      const stunden = num("stunden", 1);
      push("sonstiges", stunden, ans.was || "");
      summaryParts.push(`${ans.was || "Auftrag"} (~${stunden} h)`);
      break;
    }
    default:
      push(itemId, num("qty", 1), "");
      summaryParts.push(name);
  }

  return { jobs, notes, summary: `${name}: ${summaryParts.join(" · ")}` };
}

function PRICE_BY_ID(id) {
  return PRICE_ITEMS.find((x) => x.id === id) || null;
}
