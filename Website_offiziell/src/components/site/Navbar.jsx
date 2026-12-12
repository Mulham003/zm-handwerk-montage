import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Phone } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";
import { phoneHref } from "@/lib/siteDefaults";

const LINKS = [
  { href: "#leistungen", label: "Leistungen" },
  { href: "#ablauf", label: "Ablauf" },
  { href: "#preise", label: "Preise" },
  { href: "#rechner", label: "Preisrechner" },
  { href: "#termin", label: "Termin" },
  { href: "#kontakt", label: "Kontakt" }
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { content } = useSiteContent();

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/" className="shrink-0 whitespace-nowrap font-display text-xl font-semibold tracking-tight text-foreground">
          ZM <span className="hidden text-primary lg:inline">– Handwerk & Montage</span>
        </Link>

        <div className="hidden items-center gap-5 lg:gap-7 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
              {l.label}
            </a>
          ))}
          <a href={phoneHref(content.phone)} className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background">
            <Phone className="h-4 w-4" /> Anrufen
          </a>
        </div>

        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menü">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="flex flex-col px-5 py-3">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-2.5 text-sm font-medium text-foreground/90">
                {l.label}
              </a>
            ))}
            <a href={phoneHref(content.phone)} className="mt-2 inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background">
              <Phone className="h-4 w-4" /> {content.phone}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}