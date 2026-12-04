import { useState } from "react";
import { Calendar, Check, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import SlotCalendar from "./booking/SlotCalendar";
import BookingForm from "./booking/BookingForm";
import { useAvailability } from "@/hooks/useAvailability";
import { createBooking, bookingsStore, blockedSlotsStore } from "@/lib/store";
import { estimateForBooking } from "@/lib/pricing";
import { SITE_DEFAULTS } from "@/lib/siteDefaults";
import { mondayOf, isoDate, addDays, formatDateDe, slotLabel, euro } from "@/lib/slots";

// Lokale Terminbuchung: Buchungen werden im Browser des Besuchers gespeichert
// (localStorage). Der Betrieb wird per E-Mail über die neue Buchung informiert.
export default function BookingCalendar() {
  const [monday, setMonday] = useState(() => mondayOf(isoDate(new Date())));
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const availability = useAvailability(monday, 6);

  async function submit(payload) {
    setLoading(true);
    setError("");
    try {
      // Verfügbarkeit lokal prüfen (Buchungen + Sperren)
      const taken = [
        ...bookingsStore
          .all()
          .filter((b) => b.appointment_date === payload.date && b.slot_start === payload.slot && b.status !== "cancelled"),
        ...blockedSlotsStore
          .all()
          .filter((x) => x.date === payload.date && (!x.slot || x.slot === payload.slot))
      ];
      if (taken.length) {
        setError("Dieses Zeitfenster ist nicht verfügbar. Bitte wählen Sie ein anderes.");
        availability.reload();
        return;
      }

      const price = estimateForBooking(payload.service, payload.quantity, "normal", payload.address);
      const booking = createBooking({
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        address: payload.address,
        service: payload.service,
        quantity: payload.quantity || "",
        message: payload.message,
        photos: payload.photos || [],
        price_total: price?.totalCost || 0,
        price_hours: price?.estimatedHours || 0,
        price_labor: price?.laborCost || 0,
        price_material: price?.materialCost || 0,
        price_travel: price?.travelCost || 0,
        price_notes: price?.notes || "",
        date: payload.date,
        slot: payload.slot
      });

      setResult({ ...booking, price });
      setSelected(null);
      availability.reload();
    } catch (err) {
      setError(err?.message || "Buchung fehlgeschlagen. Bitte telefonisch anfragen.");
    } finally {
      setLoading(false);
    }
  }

  function mailtoHref() {
    const subject = encodeURIComponent(`Terminanfrage / طلب موعد: ${result?.service} am ${result?.appointment_date}`);
    const estimate = result?.price?.totalCost;
    const estimateDe = estimate ? `Unverbindliche Kostenschätzung: ${estimate.toLocaleString("de-DE")} €\n` : "";
    const estimateAr = estimate ? `التكلفة التقديرية (غير ملزمة): ${estimate.toLocaleString("de-DE")} €\n` : "";
    const body = encodeURIComponent(
      `Guten Tag Herr Maat,\n\nich habe auf der Website einen Termin reserviert:\n\n` +
      `Leistung: ${result?.service}\nDatum: ${result?.appointment_date} · ${result?.appointment_time} Uhr\n` +
      `Name: ${result?.name}\nTelefon: ${result?.phone}\nEinsatzort: ${result?.address}\n` +
      `${result?.quantity ? `Umfang: ${result.quantity}\n` : ""}` +
      `${result?.message ? `Beschreibung: ${result.message}\n` : ""}` +
      estimateDe +
      `\nBitte bestätigen Sie den Termin.\n\nViele Grüße\n\n` +
      `————————————————\n\n` +
      `السلام عليكم،\n\nلقد حجزت موعداً عبر الموقع الإلكتروني، وإليك تفاصيل العمل بالعربية:\n\n` +
      `الخدمة: ${result?.service}\nالتاريخ: ${result?.appointment_date} · الساعة ${result?.appointment_time}\n` +
      `الاسم: ${result?.name}\nرقم الهاتف: ${result?.phone}\nعنوان العمل: ${result?.address}\n` +
      `${result?.quantity ? `حجم العمل: ${result.quantity}\n` : ""}` +
      `${result?.message ? `الوصف: ${result.message}\n` : ""}` +
      estimateAr +
      `\nيرجى تأكيد الموعد. شكراً جزيلاً`
    );
    return `mailto:${SITE_DEFAULTS.email}?subject=${subject}&body=${body}`;
  }

  return (
    <section id="termin" className="border-t border-border/70 bg-background py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-10 max-w-2xl">
          <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-widest text-primary">
            <Calendar className="h-4 w-4" /> Terminkalender
          </p>
          <h2 className="font-display text-3xl font-semibold text-foreground sm:text-4xl">Freien Termin auswählen</h2>
          <p className="mt-4 text-muted-foreground">
            Wählen Sie im Kalender ein freies Zeitfenster (täglich 08:00–19:00 Uhr). Belegte Termine sind durchgestrichen.
            Nach dem Absenden erhalten Sie sofort eine Schätzung nach der Preisliste – die Bestätigung erfolgt
            anschließend telefonisch oder per E-Mail.
          </p>
        </div>

        {result ? (
          <div className="rounded-xl border border-primary/40 bg-card p-10 text-center">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Check className="h-7 w-7" />
            </div>
            <h3 className="font-display text-2xl font-semibold text-foreground">Termin reserviert</h3>
            <p className="mx-auto mt-2 max-w-md text-muted-foreground">
              {formatDateDe(result.appointment_date)} · {result.appointment_time} Uhr.
              {" "}Bitte senden Sie uns die Buchung mit dem Button unten – so erreichen Sie uns sicher.
            </p>

            <a href={mailtoHref()} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90">
              <Mail className="h-4 w-4" /> Buchung per E-Mail senden
            </a>
            <p className="mt-2 text-xs text-muted-foreground">
              Die E-Mail enthält die Auftrags-Details auf Deutsch und Arabisch (بالعربية أيضاً).
            </p>

            {result.price?.totalCost ? (
              <div className="mx-auto mt-6 max-w-md rounded-lg border border-border bg-muted/40 p-5 text-left">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Unverbindliche Kostenschätzung</p>
                <p className="mt-1 font-display text-3xl font-semibold text-foreground">{euro(result.price.totalCost)}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  ca. {result.price.estimatedHours} h Arbeit ·{" "}
                  <span className="font-semibold text-emerald-600">Anfahrt kostenlos</span>
                  {result.price.materialCost ? ` · Material ${euro(result.price.materialCost)}` : ""}
                </p>
                {result.price.notes && <p className="mt-2 text-sm italic text-muted-foreground">{result.price.notes}</p>}
              </div>
            ) : (
              <div className="mx-auto mt-6 max-w-md rounded-lg border border-border bg-muted/40 p-5 text-left text-sm text-muted-foreground">
                <p>Preis nach Auftragsprüfung – wir melden uns mit einem fairen Festpreis.</p>
              </div>
            )}

            {result.access_token && (
              <div className="mx-auto mt-6 max-w-md rounded-lg border border-primary/40 bg-primary/10 p-5 text-left">
                <p className="text-sm font-semibold text-foreground">Bitte notieren Sie sich diesen Termin oder machen Sie einen Screenshot dieser Seite.</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Über den folgenden Link können Sie Ihren Termin jederzeit einsehen oder stornieren (gilt in diesem Browser):
                </p>
                <a
                  href={`${window.location.origin}/termin-status?token=${result.access_token}`}
                  className="mt-2 block break-all text-sm font-medium text-primary underline"
                >
                  {`${window.location.origin}/termin-status?token=${result.access_token}`}
                </a>
              </div>
            )}

            <Button variant="outline" className="mt-6" onClick={() => setResult(null)}>Weiteren Termin buchen</Button>
          </div>
        ) : (
          <div className="grid gap-6">
            <SlotCalendar
              monday={monday}
              onShift={(d) => setMonday(addDays(monday, d))}
              availability={availability}
              selected={selected}
              onSelect={setSelected}
            />
            {selected ? (
              <BookingForm selected={selected} onSubmit={submit} loading={loading} error={error} />
            ) : (
              <p className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-muted-foreground">
                Bitte wählen Sie oben ein freies Zeitfenster aus.
              </p>
            )}
            {loading && (
              <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Ihre Anfrage wird geprüft und der Preis berechnet…
              </p>
            )}
          </div>
        )}

        <p className="mt-6 text-xs text-muted-foreground">
          Hinweis: Stornierungen bitte spätestens 24 Stunden vor dem Termin – danach fällt eine Gebühr von 25 € an,
          bei unnötigem Erscheinen die volle Stundengebühr. {selected ? `Ausgewählt: ${slotLabel(selected.slot)} Uhr.` : ""}
        </p>
      </div>
    </section>
  );
}
