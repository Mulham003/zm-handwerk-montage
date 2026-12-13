import { ArrowRight, ExternalLink } from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { getIcon } from "@/lib/services";
import { Image } from "@/components/ui/image";
import EditableSection from "@/components/site/EditableSection";

const SERVICE_FIELDS = [
  { key: "name", label: "Name" },
  { key: "desc", label: "Beschreibung", type: "textarea", rows: 3 },
  { key: "price_from", label: "Richtpreis" },
  { key: "price_note", label: "Preishinweis" },
  { key: "hourly", label: "Stundensatz (€)", type: "number" },
  { key: "icon_image", label: "Eigenes Icon", type: "image" }
];

function serviceSeoUrl(slug) {
  return `/services/${slug}.html`;
}

export default function Services() {
  const { services, updateService } = useServices();

  return (
    <section id="leistungen" className="zm-section bg-background">
      <div className="mx-auto max-w-6xl px-5">
        <header className="mb-12 max-w-2xl">
          <p className="zm-eyebrow">Leistungsspektrum</p>
          <h2 className="zm-h2">Montage, Elektro, Küchen & mehr – alles aus einer Hand</h2>
          <p className="zm-lead">
            Klare Leistungen, klare Preise. Jeder Bereich hat seinen fairen Tarif – Mindestbuchung 1 h,
            danach je angefangene 15 Minuten. <span className="font-semibold text-foreground">Anfahrt kostenlos.</span>
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => {
            const Icon = getIcon(s.icon);
            const hasSeoPage = s.seoSlug;
            return (
              <EditableSection
                key={s.id || s.name}
                title={`Leistung: ${s.name}`}
                fields={SERVICE_FIELDS}
                initialData={s}
                onSave={(updates) => updateService(s.id, updates)}
              >
                <div className="zm-card zm-card-hover group flex h-full flex-col p-5">
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center overflow-hidden rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    {s.icon_image ? (
                      <Image src={s.icon_image} alt={s.name} className="h-full w-full p-1" fittingType="fit" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </div>
                  <h3 className="font-display text-lg font-semibold leading-snug text-foreground">{s.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
                  <div className="mt-4 border-t border-border/70 pt-3">
                    <p className="text-sm font-semibold text-foreground tabular-nums">{s.price_from}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {s.price_note}{!/h/.test(s.price_from || "") && s.hourly ? ` · ${s.hourly} €/h Lohn` : ""}
                    </p>
                  </div>
                  {hasSeoPage ? (
                    <a
                      href={serviceSeoUrl(s.seoSlug)}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors group-hover:gap-2.5"
                      title={`Zur Detailseite: ${s.name}`}
                    >
                      Mehr erfahren <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : (
                    <a href="#termin" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors group-hover:gap-2.5">
                      Termin anfragen <ArrowRight className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </EditableSection>
            );
          })}

          <a
            href="#rechner"
            className="zm-card zm-card-hover group flex flex-col justify-between border-primary/40 bg-primary/5 p-5"
          >
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <ArrowRight className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-foreground">
                Preis in 30 Sekunden
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Leistung wählen, Menge eintragen – Sie sehen sofort den Endpreis ohne Anfahrt.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
              Preis berechnen
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}