import { useEffect, useState } from "react";
import { CalendarCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useServices } from "@/hooks/useServices";
import { formatDateDe, slotLabel } from "@/lib/slots";
import PhotoUpload from "./PhotoUpload";
import CancelPolicyDialog from "./CancelPolicyDialog";

export default function BookingForm({ selected, onSubmit, loading, error }) {
  const { services } = useServices();
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", service: "", quantity: "", message: "" });
  const [photos, setPhotos] = useState([]);
  const [fromAssistant, setFromAssistant] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [localError, setLocalError] = useState("");

  // Angaben aus dem Preis-Assistenten übernehmen (Event oder sessionStorage-Draft).
  useEffect(() => {
    function applyDraft(draft) {
      if (!draft) return;
      const validNames = new Set(services.map((s) => s.name));
      setForm((f) => ({
        ...f,
        service: validNames.has(draft.service) ? draft.service : "Sonstiges",
        quantity: draft.quantity || f.quantity,
        message: [draft.message, f.message].filter(Boolean).join("\n")
      }));
      if (draft.photos?.length) setPhotos(draft.photos.slice(0, 4));
      setFromAssistant(true);
    }
    function onEvent(e) { applyDraft(e.detail); }
    window.addEventListener("zmhw:apply-draft", onEvent);
    try {
      const draft = JSON.parse(sessionStorage.getItem("zmhw_calc_draft") || "null");
      if (draft) {
        applyDraft(draft);
        sessionStorage.removeItem("zmhw_calc_draft");
      }
    } catch { /* kein Draft vorhanden */ }
    return () => window.removeEventListener("zmhw:apply-draft", onEvent);
  }, [services]);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  function openPolicy(e) {
    e.preventDefault();
    setLocalError("");
    if (!form.name || !form.phone || !form.service || !form.address) {
      setLocalError("Bitte Name, Telefon, Leistung und Einsatzadresse angeben.");
      return;
    }
    setPolicyOpen(true);
  }

  async function confirm() {
    await onSubmit({ ...form, photos, date: selected.date, slot: selected.slot });
    setPolicyOpen(false);
  }

  return (
    <form onSubmit={openPolicy} className="rounded-xl border border-border bg-card p-6">
      <div className="mb-5 space-y-2">
        <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-4 py-3 text-sm">
          <CalendarCheck className="h-4 w-4 text-primary" />
          <span className="font-semibold text-foreground">
            {formatDateDe(selected.date)} · {slotLabel(selected.slot)} Uhr
          </span>
        </div>
        {fromAssistant && (
          <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2 text-xs text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" />
            Angaben aus dem Preis-Assistenten übernommen – Sie können sie hier noch anpassen.
          </div>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="bn">Name *</Label>
          <Input id="bn" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Ihr Name" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bp">Telefon *</Label>
          <Input id="bp" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="0176 …" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="be">E-Mail (für Bestätigung)</Label>
          <Input id="be" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="name@beispiel.de" />
        </div>
        <div className="space-y-2">
          <Label>Leistung *</Label>
          <Select value={form.service} onValueChange={(v) => set("service", v)}>
            <SelectTrigger><SelectValue placeholder="Leistung wählen" /></SelectTrigger>
            <SelectContent>
              {services.map((s) => (
                <SelectItem key={s.id || s.name} value={s.name}>{s.name}</SelectItem>
              ))}
              <SelectItem value="Sonstiges">Sonstiges</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="bq">Umfang (z. B. 3 lfm, 2 h, 1 Gerät)</Label>
          <Input id="bq" value={form.quantity} onChange={(e) => set("quantity", e.target.value)} placeholder="z. B. 3 lfm" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="ba">Einsatzadresse *</Label>
          <Input id="ba" value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Straße, PLZ Berlin" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="bm">Beschreibung des Auftrags</Label>
          <Textarea id="bm" rows={3} value={form.message} onChange={(e) => set("message", e.target.value)} placeholder="Was soll gemacht werden? Besonderheiten, Zugang, Dringlichkeit…" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Fotos hochladen</Label>
          <PhotoUpload photos={photos} onChange={setPhotos} />
        </div>
      </div>

      {(localError || error) && <p className="mt-4 text-sm text-destructive">{localError || error}</p>}

      <Button type="submit" className="mt-6 w-full sm:w-auto" disabled={loading}>
        Termin verbindlich anfragen
      </Button>

      <CancelPolicyDialog open={policyOpen} onOpenChange={setPolicyOpen} onConfirm={confirm} loading={loading} />
    </form>
  );
}