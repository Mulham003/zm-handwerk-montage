import { ArrowRight, Calendar, Phone, Car, Clock } from "lucide-react";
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
  const isDefaultLogo = !content.hero_image || content.hero_image === LOGO_IMG;

  return (
    <EditableSection
      title="Hero-Bereich"
      fields={HERO_FIELDS}
      initialData={content}
      onSave={(updates) => save(updates)}
    >
      <section className="relative overflow-hidden border-b border-border/60 bg-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[30rem] bg-[radial-gradient(70%_100%_at_15%_0%,hsl(var(--primary)/0.12),transparent_70%)]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 md:grid-cols-[1.05fr_0.95fr] md:gap-16 md:py-24">
          <div>
            <p className="zm-eyebrow">{content.hero_badge}</p>

            <h1 className="font-display text-[2.5rem] font-semibold leading-[1.06] tracking-tight text-foreground sm:text-5xl md:text-[3.6rem]">
              {content.hero_title}
              <span className="mt-2 block text-primary">{content.hero_highlight}</span>
              {content.hero_title_suffix ? (
                <span className="mt-4 block font-body text-lg font-medium leading-snug text-muted-foreground sm:text-xl">
                  {content.hero_title_suffix}
                </span>
              ) : null}
            </h1>

            <p className="mt-6 max-w-lg whitespace-pre-line leading-relaxed text-muted-foreground">
              {content.hero_subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#termin"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition hover:-translate-y-0.5 hover:bg-foreground/90 active:translate-y-0 sm:w-auto"
              >
                <Calendar className="h-4 w-4" /> Termin buchen
              </a>
              <a
                href="#rechner"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-border px-6 text-sm font-semibold text-foreground transition hover:-translate-y-0.5 hover:border-primary hover:text-primary active:translate-y-0 sm:w-auto"
              >
                Preis berechnen <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <dl className="mt-10 grid gap-x-6 gap-y-4 border-t border-border/70 pt-6 text-sm sm:grid-cols-2">
              <div>
                <dt className="flex items-center gap-2.5 font-medium text-foreground">
                  <Car className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  Anfahrt kostenlos
                </dt>
                <dd className="pl-[26px] text-muted-foreground">in ganz Berlin</dd>
              </div>
              <div>
                <dt className="flex items-center gap-2.5 font-medium text-foreground">
                  <Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  Mo – So, 8 – 18 Uhr
                </dt>
                <dd className="pl-[26px] text-muted-foreground">feste Termine</dd>
              </div>
            </dl>

            <a
              href={phoneHref(content.phone)}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-foreground transition hover:text-primary"
            >
              <Phone className="h-4 w-4 text-primary" />{` ${content.phone}`}
            </a>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div aria-hidden="true" className="absolute -inset-3 rounded-[1.75rem] border border-primary/25" />
            <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-[0_30px_60px_-45px_rgba(48,38,22,0.65)]">
              <Image
                src={isDefaultLogo ? "/logo-800.webp" : content.hero_image}
                srcSet={isDefaultLogo ? "/logo-480.webp 480w, /logo-800.webp 800w" : undefined}
                sizes={isDefaultLogo ? "(min-width: 768px) 448px, 90vw" : undefined}
                width={800}
                height={800}
                fetchpriority="high"
                decoding="async"
                alt="ZM – Handwerk & Montage Berlin"
                className="h-auto w-full"
                fittingType="fit"
              />
            </div>
          </div>
        </div>
      </section>
    </EditableSection>
  );
}
