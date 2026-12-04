import { useState } from "react";
import { Clock, Loader2, Mail, MapPin, Phone, X, CalendarClock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Image } from "@/components/ui/image";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { bookingOps } from "@/lib/store";
import { SLOT_STARTS, slotLabel, formatDateDe, euro } from "@/lib/slots";

// Lokale Admin-Operationen: E-Mail-Versand ist ohne Server nicht möglich –
// Änderungen sind im /termin-status-Link des Kunden sichtbar (gleiches Browser-Gerät).
export default function BookingDetail({ booking, open, onOpenChange, onChanged }) {
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [delay, setDelay] = useState("60");
  const [newDate, setNewDate] = useState(booking?.appointment_date || "");
  const [newSlot, setNewSlot] = useState(booking?.slot_start || "10:00");

  if (!booking) return null;

  async function op(action, payload, label) {
    setBusy(label);
    setMsg("");
    try {
      if (action === "cancel_booking") bookingOps.cancelBooking(booking.id, payload?.note || "Vom Betrieb abgesagt");
      else if (action === "propose_delay") bookingOps.proposeDelay(booking.id, payload?.minutes);
      else if (action === "propose_reschedule") bookingOps.proposeReschedule(booking.id, payload?.date, payload?.slot);
      else if (action === "set_status") bookingOps.setStatus(booking.id, payload?.status);
      else throw new Error("Unbekannte Aktion.");
      setMsg("Erledigt – der Status ist über den Termin-Link des Kunden sichtbar. Bitte den Kunden zusätzlich telefonisch informieren.");
      onChanged?.();
    } catch (err) {
      setMsg("Fehler: " + (err?.message || "unbekannt"));
    } finally {
      setBusy("");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{booking.service} – {booking.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-1.5 text-sm">
          <p className="inline-flex items-center gap-2 text-foreground"><CalendarClock className="h-4 w-4 text-primary" /> {formatDateDe(booking.appointment_date)} · {booking.appointment_time} Uhr</p>
          <p className="inline-flex items-center gap-2 text-muted-foreground"><Phone className="h-4 w-4 text-primary" /> {booking.phone}</p>
          {booking.email && <p className="inline-flex items-center gap-2 text-muted-foreground"><Mail className="h-4 w-4 text-primary" /> {booking.email}</p>}
          {booking.address && <p className="inline-flex items-center gap-2 text-muted-foreground"><MapPin className="h-4 w-4 text-primary" /> {booking.address}</p>}
        </div>

        {booking.message && <p className="rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">{booking.message}</p>}

        {booking.price_total ? (
          <div className="rounded-lg border border-border bg-muted/40 p-4">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Unverbindliche Kostenschätzung</p>
            <p className="font-display text-2xl font-semibold text-foreground">{euro(booking.price_total)}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              ca. {booking.price_hours} h · Lohn {euro(booking.price_labor)} · Material {euro(booking.price_material)} ·{" "}
              {booking.price_travel ? <>Anfahrt {euro(booking.price_travel)}</> : "Anfahrt kostenlos"}
            </p>
            {booking.price_notes && <p className="mt-2 text-sm italic text-muted-foreground">{booking.price_notes}</p>}
          </div>
        ) : null}

        {(booking.photos || []).length > 0 && (
          <div>
            <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Fotos des Kunden</p>
            <div className="flex flex-wrap gap-3">
              {booking.photos.map((p) => (
                <a key={p} href={p} target="_blank" rel="noreferrer">
                  <Image src={p} alt="Foto" className="h-28 w-28 rounded-lg border border-border" />
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-4 rounded-lg border border-border p-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Verspätung melden (Minuten)</Label>
            <div className="flex gap-2">
              <Input type="number" min="15" step="15" value={delay} onChange={(e) => setDelay(e.target.value)} />
              <Button variant="outline" disabled={!!busy} onClick={() => op("propose_delay", { minutes: Number(delay) }, "delay")}>
                {busy === "delay" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clock className="h-4 w-4" />} Senden
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Termin verschieben</Label>
            <div className="flex gap-2">
              <Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
              <Select value={newSlot} onValueChange={setNewSlot}>
                <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SLOT_STARTS.map((s) => <SelectItem key={s} value={s}>{slotLabel(s)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="sm" disabled={!!busy} onClick={() => op("propose_reschedule", { date: newDate, slot: newSlot }, "resch")}>
              {busy === "resch" ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null} Vorschlag an Kunden senden
            </Button>
          </div>
        </div>

        {msg && <p className="text-sm text-foreground">{msg}</p>}

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={!!busy} onClick={() => op("set_status", { status: "confirmed" }, "conf")}>
            <CheckCircle2 className="mr-1.5 h-4 w-4" /> Bestätigen
          </Button>
          <Button size="sm" variant="outline" disabled={!!busy} onClick={() => op("set_status", { status: "completed" }, "done")}>Erledigt</Button>
          <Button size="sm" variant="ghost" className="text-destructive" disabled={!!busy} onClick={() => op("cancel_booking", { note: "" }, "cancel")}>
            <X className="mr-1.5 h-4 w-4" /> Termin absagen
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}