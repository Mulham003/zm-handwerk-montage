import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Phone, ChevronDown, Hammer, Zap, Home, UtensilsCrossed, Droplet, DoorOpen, PaintBucket, Fence } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";
import { phoneHref } from "@/lib/siteDefaults";
import { SEO_SERVICE_PAGES } from "@/lib/services";

const LINKS = [
  { href: "#leistungen", label: "Leistungen" },
  { href: "#ablauf", label: "Ablauf" },
  { href: "#preise", label: "Preise" },
  { href: "#rechner", label: "Preisrechner" },
  { href: "#termin", label: "Termin" },
  { href: "#kontakt", label: "Kontakt" }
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

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { content } = useSiteContent();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/" className="shrink-0 whitespace-nowrap font-display text-xl font-semibold tracking-tight text-foreground">
          ZM <span className="hidden text-primary lg:inline">– Handwerk & Montage</span>
        </Link>

        <div className="hidden items-center gap-5 lg:gap-7 md:flex" ref={dropdownRef}>
          {LINKS.map((l, idx) => {
            if (l.href === "#leistungen") {
              return (
                <div key={l.href} className="relative">
                  <button
                    onClick={(e) => { e.preventDefault(); setDropdownOpen(!dropdownOpen); }}
                    className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                    aria-expanded={dropdownOpen}
                    aria-haspopup="true"
                  >
                    {l.label}
                    <ChevronDown className={`h-4 w-4 transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
                  </button>
                  {dropdownOpen && (
                    <div className="absolute left-0 top-full mt-2 min-w-[220px] rounded-lg border border-border bg-background p-2 shadow-lg z-50 animate-in fade-in-0 zoom-in-95 duration-150">
                      {SEO_SERVICE_PAGES.map((page) => {
                        const Icon = SERVICE_ICONS[page.slug] || Hammer;
                        return (
                          <a
                            key={page.slug}
                            href={serviceSeoUrl(page.slug)}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-foreground/90 rounded-md hover:bg-primary/10 hover:text-primary transition-colors"
                            title={page.name}
                          >
                            <Icon className="h-4 w-4 text-primary" />
                            {page.name}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }
            return (
              <a key={l.href} href={l.href} className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
                {l.label}
              </a>
            );
          })}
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
            {LINKS.map((l) => {
              if (l.href === "#leistungen") {
                return (
                  <div key={l.href} className="border-t border-border my-2 pt-2">
                    <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{l.label}</p>
                    {SEO_SERVICE_PAGES.map((page) => {
                      const Icon = SERVICE_ICONS[page.slug] || Hammer;
                      return (
                        <a
                          key={page.slug}
                          href={serviceSeoUrl(page.slug)}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-foreground/90 rounded-md hover:bg-primary/10 hover:text-primary transition-colors"
                        >
                          <Icon className="h-4 w-4 text-primary" />
                          {page.name}
                        </a>
                      );
                    })}
                  </div>
                );
              }
              return (
                <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-2.5 text-sm font-medium text-foreground/90">
                  {l.label}
                </a>
              );
            })}
            <a href={phoneHref(content.phone)} className="mt-2 inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background">
              <Phone className="h-4 w-4" /> {content.phone}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}