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
    <section id="leistungen" className="border-t border-border/70 bg-background py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-12 max-w-2xl">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Leistungsspektrum</p>
          <h2 className="font-display text-3xl font-semibold text-foreground sm:text-4xl">Montage, Elektro, Küchen & mehr – alles aus einer Hand</h2>
          <p className="mt-4 text-muted-foreground">
            Klare Leistungen, klare Preise. Jeder Bereich hat seinen fairen Tarif – Mindestbuchung 1 h, danach je angefangene 15 Minuten.{" "}
            <span className="font-semibold text-emerald-600">Anfahrt kostenlos!</span>
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
                <div className="group flex h-full flex-col rounded-xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-lg">
                  <div className="mb-5 inline-flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg bg-secondary/20 text-secondary-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    {s.icon_image ? (
                      <Image src={s.icon_image} alt={s.name} className="h-full w-full p-1" fittingType="fit" />
                    ) : (
                      <Icon className="h-6 w-6" />
                    )}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-foreground">{s.name}</h3>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground">{s.desc}</p>
                  <div className="mt-5 border-t border-border pt-4">
                    <p className="text-sm font-medium text-foreground">{s.price_from}</p>
                    <p className="text-xs text-muted-foreground">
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
        </div>
      </div>
    </section>
  );
}