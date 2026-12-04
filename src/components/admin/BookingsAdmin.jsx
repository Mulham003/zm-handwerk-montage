import { useEffect, useState } from "react";
import { CalendarDays, ImageIcon, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import BookingDetail from "./BookingDetail";
import BlockTimeAdmin from "./BlockTimeAdmin";
import { bookingsStore } from "@/lib/store";
import { formatDateDe, euro } from "@/lib/slots";

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  delay_proposed: "bg-sky-100 text-sky-800",
  reschedule_proposed: "bg-sky-100 text-sky-800",
  completed: "bg-secondary/30 text-secondary-foreground",
  cancelled: "bg-destructive/15 text-destructive"
};

const STATUS_LABEL = {
  pending: "offen",
  confirmed: "bestätigt",
  delay_proposed: "Verspätung gemeldet",
  reschedule_proposed: "Ersatztermin vorgeschlagen",
  completed: "erledigt",
  cancelled: "storniert"
};

export default function BookingsAdmin() {
  const [bookings, setBookings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const res = [...bookingsStore.all()].sort((a, b) => {
        const av = a.appointment_date || "";
        const bv = b.appointment_date || "";
        return av < bv ? -1 : av > bv ? 1 : 0;
      }).slice(0, 100);
      setBookings(res);
      setActive((a) => (a ? res.find((b) => b.id === a.id) || null : null));
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  // Änderungen durch die KI-Assistentin (Termin angelegt/storniert/verschoben) sofort übernehmen
  useEffect(() => {
    const onChange = () => { load(); };
    window.addEventListener("zmhw:data-changed", onChange);
    return () => window.removeEventListener("zmhw:data-changed", onChange);
  }, []);

  return (
    <div className="space-y-6">
      <BlockTimeAdmin onChanged={load} />

      <div className="flex items-center justify-between">
        <p className="text-muted-foreground">Termine öffnen, bestätigen, verschieben oder absagen.</p>
        <Button variant="outline" size="sm" onClick={load}>Aktualisieren</Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : !bookings || bookings.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <CheckCircle2 className="mx-auto mb-3 h-8 w-8 text-secondary" />
          <p className="text-muted-foreground">Noch keine Terminanfragen.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {bookings.map((b) => (
            <button
              key={b.id}
              onClick={() => setActive(b)}
              className="rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-primary"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">{b.name}</h3>
                  <p className="text-sm text-muted-foreground">{b.service}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[b.status] || STATUS_STYLES.pending}`}>
                  {STATUS_LABEL[b.status] || b.status}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-primary" /> {formatDateDe(b.appointment_date)} · {b.appointment_time}</span>
                {b.price_total ? <span className="font-semibold text-foreground">{euro(b.price_total)}</span> : null}
                {(b.photos || []).length > 0 && (
                  <span className="inline-flex items-center gap-1.5"><ImageIcon className="h-4 w-4 text-primary" /> {b.photos.length} Foto(s)</span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      <BookingDetail
        booking={active}
        open={!!active}
        onOpenChange={(o) => !o && setActive(null)}
        onChanged={load}
      />
    </div>
  );
}