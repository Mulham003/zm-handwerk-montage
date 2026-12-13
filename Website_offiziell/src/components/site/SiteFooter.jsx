import { Phone, Mail, MapPin, Hammer, Wrench, Zap, Home, UtensilsCrossed, Droplet, DoorOpen, PaintBucket, Fence } from "lucide-react";
import { Link } from "react-router-dom";
import { useSiteContent } from "@/hooks/useSiteContent";
import { phoneHref } from "@/lib/siteDefaults";
import { SEO_SERVICE_PAGES } from "@/lib/services";
import EditableSection from "@/components/site/EditableSection";

const FOOTER_FIELDS = [
  { key: "footer_tagline", label: "Footer-Überschrift", type: "textarea", rows: 3 },
  { key: "footer_intro", label: "Footer-Einleitung", type: "textarea", rows: 3 },
  { key: "phone", label: "Telefon" },
  { key: "email", label: "E-Mail" },
  { key: "location", label: "Standort" }
];

const SERVICE_ICONS = {
  "montage-moebelaufbau-berlin": Hammer,
  "elektro-geraeteservice-berlin": Zap,
  "hausmeisterservice-kleinreparaturen-berlin": Home,
  "kuechenmontage-berlin": UtensilsCrossed,
  "sanitaerarbeiten-berlin": Droplet,
  "fenster-tueren-montage-berlin": DoorOpen,
  "maler-tapezierarbeiten-berlin": PaintBucket,
  "zaun-torbau-berlin": Fence
};

function serviceSeoUrl(slug) {
  return `/services/${slug}.html`;
}

export default function SiteFooter() {
  const { content, save } = useSiteContent();
  const taglineLines = (content.footer_tagline || "").split("\n");

  return (
    <EditableSection
      title="Kontakt-/Footer-Bereich"
      fields={FOOTER_FIELDS}
      initialData={content}
      onSave={(updates) => save(updates)}
    >
      <footer id="kontakt" className="bg-foreground text-background">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <div className="grid gap-10 md:grid-cols-[1.5fr_0.9fr_0.9fr]">
            <div className="md:col-span-1">
              <h3 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
                {taglineLines.map((l, i) => (
                  <span key={i}>
                    {l}
                    {i < taglineLines.length - 1 && <br />}
                  </span>
                ))}
              </h3>
              <p className="mt-4 max-w-md whitespace-pre-line text-background/70">{content.footer_intro}</p>
              <p className="mt-2 max-w-md text-sm text-background/60">
                Hinweis: <span className="font-semibold text-primary">Anfahrt innerhalb Berlins kostenlos</span> – ausgenommen Besichtigung bzw. Anfahrt ohne Auftrag (pauschal 50 €); außerhalb nach Absprache.
              </p>
              <a href="#termin" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02]">
                Termin vereinbaren
              </a>
            </div>

            <div className="grid gap-3 self-start">
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">Kontakt</p>
              <a href={phoneHref(content.phone)} className="inline-flex items-start gap-3 text-background/90 transition-colors hover:text-primary">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="break-words">{content.phone}</span>
              </a>
              <a href={`mailto:${content.email}`} className="inline-flex items-start gap-3 text-[13px] text-background/90 transition-colors hover:text-primary">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="min-w-0 break-words">{content.email}</span>
              </a>
              <p className="inline-flex items-start gap-3 text-background/90">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="break-words">{content.location}</span>
              </p>
              <p className="inline-flex items-start gap-3 text-background/90">
                <Hammer className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span>ZM – Handwerk &amp; Montage</span>
              </p>
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">Service-Seiten</p>
              <nav className="mt-3 grid gap-3">
                {SEO_SERVICE_PAGES.map((page) => {
                  const Icon = SERVICE_ICONS[page.slug] || Wrench;
                  return (
                    <a
                      key={page.slug}
                      href={serviceSeoUrl(page.slug)}
                      className="inline-flex items-start gap-2.5 text-sm leading-snug text-background/80 transition-colors hover:text-primary"
                      title={page.name}
                    >
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span className="min-w-0">{page.name}</span>
                    </a>
                  );
                })}
              </nav>
            </div>
          </div>

          <div className="mt-14 border-t border-background/20 pt-6">
            <div className="flex flex-col items-start justify-between gap-3 text-xs text-background/50 sm:flex-row sm:items-center">
              <span>© {new Date().getFullYear()} ZM – Handwerk & Montage. Alle Rechte vorbehalten.</span>
              <div className="flex items-center gap-4">
                <span className="hidden sm:inline">Faire Preise · Saubere Ausführung · Termintreue</span>
                <Link to="/impressum" className="transition-colors hover:text-primary">Impressum</Link>
                <Link to="/datenschutz" className="transition-colors hover:text-primary">Datenschutz</Link>
                <Link to="/admin" className="transition-colors hover:text-primary">Admin</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </EditableSection>
  );
}