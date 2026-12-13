import { Clock, MapPin, Car, Euro, ShieldCheck } from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { useSiteContent } from "@/hooks/useSiteContent";
import { PRICE_ITEMS } from "@/lib/pricing";

// Preisliste auf Basis der recherchierten Berliner Marktpreise (Stand 25.10.2026).
// Endpreise – gemäß § 19 UStG wird keine Umsatzsteuer berechnet.

export default function Pricing() {
  const { services } = useServices();
  const { content } = useSiteContent();

  const ROWS = [
    ...services.map((s) => ({ name: s.name, price: s.price_from, note: s.price_note })),
    { name: "Besichtigung / Kostenvoranschlag vor Ort", price: "50 €", note: "bis 30 min · jede weitere 10 min +5 € · Anfahrt inklusive" },
    { name: "Waschmaschine / Geschirrspüler anschließen", price: "80 €", note: "inkl. Anfahrt · unterbauen 100 €" },
    { name: "Elektroherd anschließen", price: "100 €", note: "an vorhandener Dose" },
    { name: "Bodenbelag entfernen + entsorgen", price: "ab 8 €/m²", note: "je nach Belag und Zugänglichkeit" }
  ];

  return (
    <section id="preise" className="zm-section bg-background">
      <div className="mx-auto max-w-6xl px-5">
        <header className="mb-12 max-w-2xl">
          <p className="zm-eyebrow">Preisliste</p>
          <h2 className="zm-h2">Transparent kalkuliert – faire Tarife</h2>
          <p className="zm-lead">
            Alle Preise sind Endpreise – gemäß § 19 UStG wird keine Umsatzsteuer berechnet – und orientieren
            sich an aktuellen Berliner Marktpreisen. Ihren exakten Preis berechnet der Rechner unten oder
            ein Festpreisangebot nach kurzer Prüfung.
          </p>
        </header>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border bg-background/60 text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-4 font-semibold">Auftragsart</th>
                <th className="px-5 py-4 font-semibold">Richtpreis</th>
                <th className="hidden px-5 py-4 font-semibold sm:table-cell">Hinweis</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.name} className="border-b border-border/60 last:border-0">
                  <td className="px-5 py-4 font-medium text-foreground">{r.name}</td>
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-primary tabular-nums">{r.price}</td>
                  <td className="hidden px-5 py-4 text-sm text-muted-foreground sm:table-cell">{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-2 rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>Mindestbuchung 1 h – danach je angefangene 15 Minuten.</span>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm font-semibold text-foreground">
            <Car className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>Anfahrt kostenlos je Auftrag – nur Besichtigung oder Anfahrt ohne Auftrag: 50 €.</span>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground">
            <Euro className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.</span>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>Eilaufträge +20 %; Festpreis nach Besichtigung möglich.</span>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-primary/40 bg-primary/10 p-4 text-sm text-foreground">
          <p className="font-semibold">Anfahrt kostenlos – mit einer Ausnahme:</p>
          <p className="mt-1 text-muted-foreground">
            Reine <strong>Besichtigung</strong> oder Anfahrt ohne Auftrag: <strong>50&nbsp;€ Pauschale inkl. Anfahrt</strong>.
            Besichtigung: 50&nbsp;€ bis 30&nbsp;min, je weitere angefangene 10&nbsp;min +5&nbsp;€.
          </p>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-secondary/40 bg-secondary/10 p-3 text-sm text-muted-foreground">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-secondary-foreground" />
          <span>
            Einsatzgebiet Berlin und nahes Umland. Für Orte außerhalb Berlins klären wir die Anfahrt kurz telefonisch –
            gerne unter {""}
            <span className="font-medium text-foreground">{content.phone}</span>.
          </span>
        </div>

        <details className="mt-6 rounded-xl border border-border bg-card p-5">
          <summary className="cursor-pointer font-display font-semibold text-foreground">Vollständige Preisliste anzeigen</summary>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            {[...new Set(PRICE_ITEMS.map((i) => i.group))].map((group) => (
              <div key={group}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">{group}</p>
                <ul className="space-y-1.5 text-sm">
                  {PRICE_ITEMS.filter((i) => i.group === group).map((i) => (
                    <li key={i.id} className="flex justify-between gap-3 border-b border-border/40 pb-1.5">
                      <span className="text-foreground">{i.name}</span>
                      <span className="whitespace-nowrap font-medium text-primary">{i.hint.split(",")[0].split(" · ")[0]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Tarifbasis: eigene Kalkulation nach Berliner Marktniveau (Stand 10/2026, gerundete glatte Werte).
            Material, Fahrtzeit und Sonderarbeiten werden gesondert berechnet.
          </p>
        </details>
      </div>
    </section>
  );
}
