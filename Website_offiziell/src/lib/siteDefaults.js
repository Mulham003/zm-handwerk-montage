export const SITE_DEFAULTS = {
  hero_badge: "ZM – Handwerk & Montage",
  hero_title: "Handwerk mit",
  hero_highlight: "Präzision",
  hero_title_suffix: "& fairem Preis.",
  hero_subtitle:
    "Montage, Hausmeister-Service, Elektro & Geräteservice, Küchenmontage, Maler & Spachtelarbeiten, Zäune.\nFaire Tarife: Montage 70 €/h · Hausmeister 60 €/h · Elektro 85 €/h · Anfahrt kostenlos.",
  hero_image: "/logo.jpg",
  footer_tagline: "Handwerk, auf das Sie sich\nverlassen können.",
  footer_intro:
    "Montage · Hausmeister · Elektro & Geräteservice · Küchenmontage · Maler & Spachtel · Zäune.\nTransparente Tarife, Anfahrt kostenlos innerhalb Berlins. Jetzt Termin anfragen.",
  phone: "0176 49622096",
  email: "zm.handwerk.montage.berlin@gmail.com",
  location: "Berlin-Reinickendorf, Märkische Zeile",
  website: "zm-handwerk-und-montage.de"
};

export function phoneHref(phone) {
  return "tel:" + (phone || "").replace(/\s/g, "");
}

export function websiteHref(website) {
  const w = website || "";
  return w.startsWith("http") ? w : "https://" + w;
}
