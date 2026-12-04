import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Check, Loader2, X, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { findBookingByToken, cancelBookingByToken, bookingsStore } from "@/lib/store";
import { formatDateDe, slotLabel, euro } from "@/lib/slots";
import { SITE_DEFAULTS } from "@/lib/siteDefaults";

const STATUS_TEXT = {
  pending: "Anfrage eingegangen – wir bestätigen in Kürze",
  confirmed: "Termin bestätigt",
  delay_proposed: "Verspätung angekündigt – Ihre Rückmeldung fehlt",
  reschedule_proposed: "Neuer Terminvorschlag – Ihre Rückmeldung fehlt",
  completed: "Auftrag abgeschlossen",
  cancelled: "Termin storniert"
};

// Lokale Termin-Verwaltung: die Buchung liegt im Browser des Besuchers (localStorage).
// Der Zugangscode-Link funktioniert daher auf demselben Gerät/Profil.
export default function BookingStatus() {
  const token = new URLSearchParams(window.location.search).get("token") || "";
  const initialAction = new URLSearchParams(window.location.search).get("action") || "";
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function run(action) {
    setBusy(true);
    setError("");
    try {
      if (action === "cancel") {
        const { booking: updated, lateCancel } = cancelBookingByToken(token);
        setBooking(updated);
        setNotice(lateCancel
          ? "Ihr Termin wurde storniert. Da die Absage weniger als 24 Stunden vorher erfolgte, berechnen wir die Ausfallgebühr von 25 €."
          : "Ihr Termin wurde storniert. Vielen Dank für die frühzeitige Information.");
      } else if (action === "accept") {
        const found = findBookingByToken(token);
        if (!found) throw new Error("Termin nicht gefunden.");
        let updated = found;
        if (found.status === "reschedule_proposed" && found.proposed_date && found.proposed_slot) {
          updated = bookingsStore.update(found.id, {
            appointment_date: found.proposed_date,
            slot_start: found.proposed_slot,
            appointment_time: slotLabel(found.proposed_slot),
            status: "confirmed",
            proposed_date: "",
            proposed_slot: "",
            delay_minutes: 0
          });
        } else {
          updated = bookingsStore.update(found.id, { status: "confirmed" });
        }
        setBooking(updated);
        setNotice("Vielen Dank – Ihre Bestätigung ist eingegangen.");
      } else {
        const found = findBookingByToken(token);
        if (!found) throw new Error("Termin nicht gefunden. Der Link funktioniert nur im selben Browser-Gerät, auf dem der Termin gebucht wurde.");
        setBooking(found);
      }
    } catch (err) {
      setError(err?.message || "Aktion fehlgeschlagen.");
    } finally {
      setBusy(false);
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!token) { setLoading(false); setError("Kein gültiger Zugangscode."); return; }
    if (initialAction === "accept") run("accept");
    else run("get");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="min-h-screen bg-background py-14">
      <div className="mx-auto max-w-2xl px-5">
        <Link to="/" className="mb-8 flex items-center gap-3">
          <Image src={SITE_DEFAULTS.hero_image} alt="Logo" className="h-12 w-12 rounded-lg" />
          <span className="font-display text-lg font-semibold text-foreground">ZM – Handwerk & Montage</span>
        </Link>

        {loading ? (
          <div className="flex justify-center py-24"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : error ? (
          <div className="rounded-xl border border-destructive/40 bg-card p-8 text-center">
            <AlertTriangle className="mx-auto mb-3 h-7 w-7 text-destructive" />
            <p className="text-muted-foreground">{error}</p>
          </div>
        ) : booking && (
          <div className="rounded-xl border border-border bg-card p-7">
            <p className="text-xs uppercase tracking-widest text-primary">Ihr Termin</p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-foreground">{booking.service}</h1>
            <p className="mt-1 inline-flex items-center gap-2 text-muted-foreground">
              <CalendarDays className="h-4 w-4 text-primary" />
              {formatDateDe(booking.appointment_date)} · {booking.appointment_time} Uhr
            </p>
            <p className="mt-4 rounded-lg bg-muted/50 px-4 py-2 text-sm font-medium text-foreground">
              {STATUS_TEXT[booking.status] || booking.status}
            </p>

            {notice && <p className="mt-4 rounded-lg border border-primary/40 bg-primary/10 p-4 text-sm text-foreground">{notice}</p>}

            {booking.status === "delay_proposed" && (
              <div className="mt-5 rounded-lg border border-primary/40 p-4">
                <p className="text-sm text-muted-foreground">
                  Wir verspäten uns voraussichtlich um <strong className="text-foreground">{booking.delay_minutes} Minuten</strong>. Ist das für Sie in Ordnung?
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" disabled={busy} onClick={() => run("accept")}><Check className="mr-1.5 h-4 w-4" /> Verspätung akzeptieren</Button>
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => run("cancel")}>Termin stornieren</Button>
                </div>
              </div>
            )}

            {booking.status === "reschedule_proposed" && (
              <div className="mt-5 rounded-lg border border-primary/40 p-4">
                <p className="text-sm text-muted-foreground">
                  Neuer Vorschlag: <strong className="text-foreground">{formatDateDe(booking.proposed_date)} · {slotLabel(booking.proposed_slot || "10:00")} Uhr</strong>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" disabled={busy} onClick={() => run("accept")}><Check className="mr-1.5 h-4 w-4" /> Neuen Termin bestätigen</Button>
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => run("cancel")}>Termin stornieren</Button>
                </div>
              </div>
            )}

            {booking.price_total ? (
              <div className="mt-6 rounded-lg border border-border bg-muted/40 p-5">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Unverbindliche Kostenschätzung</p>
                <p className="mt-1 font-display text-2xl font-semibold text-foreground">{euro(booking.price_total)}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  ca. {booking.price_hours} h · Arbeit {euro(booking.price_labor)} · Material {euro(booking.price_material)} ·{" "}
                  {booking.price_travel
                    ? <>Anfahrt {euro(booking.price_travel)}</>
                    : <span className="font-semibold text-emerald-600">Anfahrt kostenlos</span>}
                </p>
              </div>
            ) : null}

            {(booking.photos || []).length > 0 && (
              <div className="mt-6">
                <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Ihre Fotos</p>
                <div className="flex flex-wrap gap-3">
                  {booking.photos.map((p) => (
                    <a key={p} href={p} target="_blank" rel="noreferrer">
                      <Image src={p} alt="Foto" className="h-24 w-24 rounded-lg border border-border" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {!["cancelled", "completed"].includes(booking.status) && booking.status !== "delay_proposed" && booking.status !== "reschedule_proposed" && (
              <div className="mt-7 border-t border-border pt-5">
                <p className="text-xs text-muted-foreground">
                  Stornierung bitte spätestens 24 Stunden vor dem Termin – danach fällt eine Gebühr von 25 € an.
                </p>
                <Button variant="outline" size="sm" className="mt-3" disabled={busy} onClick={() => run("cancel")}>
                  <X className="mr-1.5 h-4 w-4" /> Termin stornieren
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
