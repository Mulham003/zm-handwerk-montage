import { ArrowRight, Calendar, ShieldCheck, Phone, Car } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useSiteContent } from "@/hooks/useSiteContent";
import { phoneHref, SITE_DEFAULTS } from "@/lib/siteDefaults";
import EditableSection from "@/components/site/EditableSection";

const LOGO_IMG = SITE_DEFAULTS.hero_image;

const HERO_FIELDS = [
  { key: "hero_badge", label: "Badge" },
  { key: "hero_title", label: "Titel (Zeile 1)" },
  { key: "hero_highlight", label: "Highlight (gold)" },
  { key: "hero_title_suffix", label: "Titel-Zusatz" },
  { key: "hero_subtitle", label: "Untertitel", type: "textarea", rows: 3 },
  { key: "hero_image", label: "Bild / Logo", type: "image" }
];

export default function Hero() {
  const { content, save } = useSiteContent();

  return (
    <EditableSection
      title="Hero-Bereich"
      fields={HERO_FIELDS}
      initialData={content}
      onSave={(updates) => save(updates)}
    >
      <section className="relative overflow-hidden border-b border-border/70 bg-background">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div>
            <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl md:text-6xl">
              <span className="mb-4 flex w-fit items-center gap-2 rounded-full border border-primary/40 bg-primary/5 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
                {content.hero_badge}
              </span>
              <span className="block">
                {content.hero_title}<br /><span className="text-primary">{content.hero_highlight}</span>{content.hero_title_suffix ? <> {content.hero_title_suffix}</> : null}
              </span>
            </h1>
            <p className="mt-5 max-w-md whitespace-pre-line text-muted-foreground">
              {content.hero_subtitle}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#termin" className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background transition-transform hover:scale-[1.02]">
                <Calendar className="h-4 w-4" /> Termin buchen
              </a>
              <a href="#rechner" className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary">
                Preis berechnen <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Zuverlässig & versichert</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 font-semibold text-emerald-700"><Car className="h-4 w-4" /> Anfahrt kostenlos (Berlin)</span>
              <a href={phoneHref(content.phone)} className="inline-flex items-center gap-2 hover:text-primary"><Phone className="h-4 w-4 text-primary" /> {content.phone}</a>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-border shadow-sm">
              <Image src={content.hero_image || LOGO_IMG} alt="ZM – Handwerk & Montage Logo" className="h-auto w-full bg-primary/5 p-6" fittingType="fit" />
            </div>
          </div>
        </div>
      </section>
    </EditableSection>
  );
}