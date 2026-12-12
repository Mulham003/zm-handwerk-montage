import { useEffect, useState } from "react";
import { Check, Loader2, Mail, MapPin, Phone, Globe } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Kontaktdaten direkt im Admin bearbeiten (Telefon, E-Mail, Standort, Website).
// Gespeichert wird im lokalen site_content-Datensatz – alle Stellen der Website
// (Navbar, Hero, Footer, Preisliste) lesen denselben Wert.

const EMPTY = { phone: "", email: "", location: "", website: "" };

export default function ContactAdmin() {
  const { content, save } = useSiteContent();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { ok, de, ar }

  useEffect(() => {
    setForm({
      phone: content.phone || "",
      email: content.email || "",
      location: content.location || "",
      website: content.website || ""
    });
  }, [content.phone, content.email, content.location, content.website]);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setMsg(null);
  }

  async function submit(e) {
    e.preventDefault();
    const phone = form.phone.trim();
    if (!phone) {
      setMsg({ ok: false, de: "Bitte eine Telefonnummer eingeben.", ar: "يُرجى إدخال رقم هاتف." });
      return;
    }
    setBusy(true);
    try {
      await save({ ...form, phone });
      setMsg({ ok: true, de: "✔ Gespeichert – die neue Nummer ist sofort auf der Website aktiv.", ar: "✔ تم الحفظ – الرقم الجديد فعّال الآن على الموقع." });
    } catch (err) {
      setMsg({ ok: false, de: "Speichern fehlgeschlagen: " + (err?.message || "unbekannt"), ar: "فشل الحفظ." });
    } finally {
      setBusy(false);
    }
  }

  const inputCls = "h-10";

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Diese Angaben erscheinen auf der Website (Kontakt, Footer, Anruf-Buttons).
      </p>

      <div className="space-y-2">
        <Label htmlFor="contact-phone" className="inline-flex items-center gap-1.5">
          <Phone className="h-3.5 w-3.5 text-primary" /> Telefonnummer · رقم الهاتف
        </Label>
        <Input
          id="contact-phone"
          value={form.phone}
          onChange={(e) => set("phone", e.target.value)}
          placeholder="0176 …"
          inputMode="tel"
          autoComplete="tel"
          className={inputCls}
          required
        />
        <p className="text-xs text-muted-foreground">
          Anruf-Link: <span className="font-mono">tel:{form.phone.replace(/\s/g, "")}</span>
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-email" className="inline-flex items-center gap-1.5">
          <Mail className="h-3.5 w-3.5 text-primary" /> E-Mail · البريد الإلكتروني
        </Label>
        <Input
          id="contact-email"
          type="email"
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
          placeholder="name@beispiel.de"
          autoComplete="email"
          className={inputCls}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-location" className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-primary" /> Standort · العنوان
        </Label>
        <Input
          id="contact-location"
          value={form.location}
          onChange={(e) => set("location", e.target.value)}
          placeholder="Berlin-Reinickendorf, …"
          className={inputCls}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-website" className="inline-flex items-center gap-1.5">
          <Globe className="h-3.5 w-3.5 text-primary" /> Website · الموقع
        </Label>
        <Input
          id="contact-website"
          value={form.website}
          onChange={(e) => set("website", e.target.value)}
          placeholder="zm-handwerk-und-montage.de"
          className={inputCls}
        />
      </div>

      {msg && (
        <div dir="auto" className={`rounded-md px-3 py-2 text-sm ${msg.ok ? "bg-green-600/10 text-green-700" : "bg-destructive/10 text-destructive"}`}>
          <span className="block">{msg.de}</span>
          <span className="block">{msg.ar}</span>
        </div>
      )}

      <Button type="submit" disabled={busy} className="w-full">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Kontaktdaten speichern
      </Button>
    </form>
  );
}
