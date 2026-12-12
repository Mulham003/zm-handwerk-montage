import { Phone, Mail, MapPin, Hammer } from "lucide-react";
import { Link } from "react-router-dom";
import { useSiteContent } from "@/hooks/useSiteContent";
import { phoneHref } from "@/lib/siteDefaults";
import EditableSection from "@/components/site/EditableSection";

const FOOTER_FIELDS = [
  { key: "footer_tagline", label: "Footer-Überschrift", type: "textarea", rows: 3 },
  { key: "footer_intro", label: "Footer-Einleitung", type: "textarea", rows: 3 },
  { key: "phone", label: "Telefon" },
  { key: "email", label: "E-Mail" },
  { key: "location", label: "Standort" }
];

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
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <h3 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
                {taglineLines.map((l, i) => (
                  <span key={i}>
                    {l}
                    {i < taglineLines.length - 1 && <br />}
                  </span>
                ))}
              </h3>
              <p className="mt-4 max-w-md whitespace-pre-line text-background/70">{content.footer_intro}</p>
              <p className="mt-2 max-w-md text-sm text-background/50">
                Hinweis: <span className="font-semibold text-emerald-400">Anfahrt innerhalb Berlins kostenlos</span> – ausgenommen Besichtigung bzw. Anfahrt ohne Auftrag (pauschal 50 €); außerhalb nach Absprache.
              </p>
              <a href="#termin" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02]">
                Termin vereinbaren
              </a>
            </div>

            <div className="grid gap-4 self-start">
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">Kontakt</p>
              <a href={phoneHref(content.phone)} className="inline-flex items-center gap-3 text-background/90 transition-colors hover:text-primary">
                <Phone className="h-5 w-5 text-primary" /> {content.phone}
              </a>
              <a href={`mailto:${content.email}`} className="inline-flex items-center gap-3 text-background/90 transition-colors hover:text-primary">
                <Mail className="h-5 w-5 text-primary" /> {content.email}
              </a>
              <p className="inline-flex items-center gap-3 text-background/90">
                <MapPin className="h-5 w-5 text-primary" /> {content.location}
              </p>
              <p className="inline-flex items-center gap-3 text-background/90">
                <Hammer className="h-5 w-5 text-primary" /> ZM – Handwerk & Montage
              </p>
            </div>
          </div>

          <div className="mt-14 border-t border-background/20 pt-6">
            <div className="flex flex-col items-start justify-between gap-3 text-xs text-background/50 sm:flex-row sm:items-center">
              <span>© {new Date().getFullYear()} ZM – Handwerk & Montage. Alle Rechte vorbehalten.</span>
              <div className="flex items-center gap-4">
                <span>Faire Preise · Saubere Ausführung · Termintreue</span>
                <Link to="/admin" className="transition-colors hover:text-primary">Admin</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </EditableSection>
  );
}