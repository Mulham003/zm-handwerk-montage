import { useEffect, useState } from "react";
import { Ban, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { blockedSlotsStore, bookingOps, bookingsStore } from "@/lib/store";
import { SLOT_STARTS, slotLabel, formatDateDe, isoDate } from "@/lib/slots";

// Lokales Sperren von Terminen. Betroffene Kunden werden nicht automatisch per
// E-Mail umgebucht (kein Server) – im Ergebnis wird zur manuellen Info aufgefordert.
export default function BlockTimeAdmin({ onChanged }) {
  const [date, setDate] = useState(isoDate(new Date()));
  const [scope, setScope] = useState("day");
  const [slot, setSlot] = useState("10:00");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [blocked, setBlocked] = useState([]);

  async function load() {
    try {
      const today = isoDate(new Date());
      setBlocked(blockedSlotsStore.all().filter((b) => b.date >= today).sort((a, b) => (a.date < b.date ? -1 : 1)));
    } catch {
      setBlocked([]);
    }
  }

  useEffect(() => { load(); }, []);

  // Sperren von der KI-Assistentin geändert? -> Sofort aktualisieren
  useEffect(() => {
    const onChange = () => { load(); };
    window.addEventListener("zmhw:data-changed", onChange);
    return () => window.removeEventListener("zmhw:data-changed", onChange);
  }, []);

  async function block() {
    setBusy(true);
    setMsg("");
    try {
      const affected = bookingsStore
        .all()
        .filter((b) => b.status !== "cancelled" && b.appointment_date >= date && (scope !== "slot" || b.slot_start === slot));
      bookingOps.block(date, scope, slot, reason);
      setMsg(affected.length
        ? `Gesperrt. ${affected.length} Buchung(en) betreffen diesen Zeitraum – bitte Kunden telefonisch einen Ersatztermin anbieten (Termine → Kunde öffnen → verschieben).`
        : "Gesperrt – keine Termine betroffen.");
      load();
      onChanged?.();
    } catch (err) {
      setMsg("Fehler: " + (err?.message || "unbekannt"));
    } finally {
      setBusy(false);
    }
  }

  async function unblock(id) {
    bookingOps.unblock(id);
    load();
    onChanged?.();
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="mb-4 inline-flex items-center gap-2 font-display text-lg font-semibold text-foreground">
        <Ban className="h-4 w-4 text-primary" /> Zeiten sperren
      </h3>
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="space-y-2">
          <Label>Datum</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Umfang</Label>
          <Select value={scope} onValueChange={setScope}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="slot">Einzelner Termin</SelectItem>
              <SelectItem value="day">Ganzer Tag</SelectItem>
              <SelectItem value="week">Ganze Woche (7 Tage)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Zeitfenster</Label>
          <Select value={slot} onValueChange={setSlot} disabled={scope !== "slot"}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {SLOT_STARTS.map((s) => <SelectItem key={s} value={s}>{slotLabel(s)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Grund (optional)</Label>
          <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Urlaub, Krankheit…" />
        </div>
      </div>
      <Button className="mt-4" onClick={block} disabled={busy}>
        {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null} Sperren & Kunden umbuchen
      </Button>
      {msg && <p className="mt-3 text-sm text-foreground">{msg}</p>}

      {blocked.length > 0 && (
        <div className="mt-5 space-y-1.5">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Gesperrte Zeiten</p>
          {blocked.map((b) => (
            <div key={b.id} className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-1.5 text-sm">
              <span className="text-foreground">
                {formatDateDe(b.date)} {b.slot ? `· ${slotLabel(b.slot)} Uhr` : "· ganzer Tag"} {b.reason ? `– ${b.reason}` : ""}
              </span>
              <button onClick={() => unblock(b.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}