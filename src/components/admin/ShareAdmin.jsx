import { useState } from "react";
import { Share2, MessageCircle, Mail, Copy, Check, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

// »Website teilen« im Admin: verschickt die Firmen-Website an Kontakte/Kunden.
// Funktioniert komplett im Browser: Web-Share (Handy), WhatsApp/E-Mail-Deeplinks,
// Copy-Fallback am PC. Keine Kontaktdaten werden gelesen oder gespeichert.

const SITE_URL = "https://zm-handwerk-und-montage.github.io/";

const DEFAULTS = {
  de: [
    "🔧 ZM – Handwerk & Montage Berlin",
    "",
    "Montage, Küchen, Elektro, Malerarbeiten & mehr.",
    "Anfahrt kostenlos, faire Festpreise, schnelle Termine.",
    "",
    "👉 Alle Infos, Preise & Online-Termin:",
    SITE_URL
  ].join("\n"),
  ar: [
    "🔧 ZM – صنع وتركيبات برلين",
    "",
    "مونتاج مطابخ وإلكترو وصباغة وصيانة عامة.",
    "المعاينة بدون تكلفة وأسعار مناسبة ومواعيد سريعة.",
    "",
    "👉 كل التفاصيل والأسعار وحجز موعد أونلاين:",
    SITE_URL
  ].join("\n")
};

const TITLE = "ZM – Handwerk & Montage";

export default function ShareAdmin() {
  const [lang, setLang] = useState("de");
  const [text, setText] = useState(DEFAULTS.de);
  const [copied, setCopied] = useState("");
  const [note, setNote] = useState("");

  function switchLang(next) {
    setLang(next);
    setText(DEFAULTS[next]);
    setCopied("");
    setNote("");
  }

  async function doShare() {
    if (!navigator.share) {
      setNote("Direkt-Teilen gibt es hier nicht – bitte kopieren (Link kopieren). / المشاركة غير متاحة هنا – استعمل النسخ.");
      return;
    }
    try {
      await navigator.share({ title: TITLE, text: text.replace(/\n+$/, ""), url: SITE_URL });
      setNote("");
    } catch {
      // abgebrochen durch Nutzer – nichts tun
    }
  }

  function doWhatsApp() {
    window.open(`https://wa.me/?text=${encodeURIComponent(text + "\n" + SITE_URL)}`, "_blank", "noopener");
  }

  function doMail() {
    const subject = TITLE;
    window.location.href = `mailto:${"?"}subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text + "\n" + SITE_URL)}`;
  }

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(SITE_URL);
      setCopied("url");
      setTimeout(() => setCopied(""), 2500);
      setNote("");
    } catch {
      setNote("Kopieren blockiert – Link bitte von Hand auswählen: " + SITE_URL);
    }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text + "\n" + SITE_URL);
      setCopied("text");
      setTimeout(() => setCopied(""), 2500);
      setNote("");
    } catch {
      setNote("Kopieren blockiert – Text bitte von Hand markieren.");
    }
  }

  return (
    <div className="space-y-4">
      {/* Textsprache */}
      <div className="flex items-center gap-2">
        <Button size="sm" variant={lang === "de" ? "default" : "outline"} onClick={() => switchLang("de")}>Deutsch</Button>
        <Button size="sm" variant={lang === "ar" ? "default" : "outline"} onClick={() => switchLang("ar")}>العربية</Button>
        <span className="text-xs text-muted-foreground" dir="auto">Text frei änderbar · النص قابل للتعديل</span>
      </div>

      {/* Vorschautext */}
      <textarea
        dir="auto"
        rows={9}
        value={text}
        onChange={(e) => { setText(e.target.value); setCopied(""); }}
        className="w-full rounded-md border border-border bg-card px-3 py-2 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/40"
        aria-label="Share-Text"
      />

      {/* Aktionen */}
      <div className="grid grid-cols-2 gap-2">
        <Button onClick={doShare} className="h-10">
          <Share2 className="h-4 w-4 mr-2" /> {navigator.share ? "Teilen" : "Teilen (fehlt)"}
        </Button>
        <Button onClick={doWhatsApp} className="h-10" variant="outline">
          <MessageCircle className="h-4 w-4 mr-2 text-green-600" /> WhatsApp
        </Button>
        <Button onClick={doMail} className="h-10" variant="outline">
          <Mail className="h-4 w-4 mr-2 text-blue-600" /> E-Mail
        </Button>
        <Button onClick={copyUrl} className="h-10" variant="outline">
          {copied === "url" ? <Check className="h-4 w-4 mr-2 text-green-600" /> : <Copy className="h-4 w-4 mr-2" />} Link kopieren
        </Button>
        <Button onClick={copyText} className="col-span-2 h-10" variant="outline">
          {copied === "text" ? <Check className="h-4 w-4 mr-2 text-green-600" /> : <Copy className="h-4 w-4 mr-2" />} Text + Link kopieren
        </Button>
      </div>

      <a
        href={SITE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-sm text-primary underline"
      >
        <ExternalLink className="h-3.5 w-3.5" /> {SITE_URL}
      </a>

      {note && <div className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground" dir="auto">{note}</div>}

      <p className="text-xs text-muted-foreground" dir="auto">
        Es werden nur der Link und dein Text verschickt – Kontakte/Termine bleiben privat in deinem Browser.
        <br />يُرسل الرابط والنص فقط – جهات الاتصال والمواعيد تبقى في متصفحك.
      </p>
    </div>
  );
}
