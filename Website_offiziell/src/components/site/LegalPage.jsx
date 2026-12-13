import Navbar from "@/components/site/Navbar";
import SiteFooter from "@/components/site/SiteFooter";
import { SiteContentProvider } from "@/hooks/useSiteContent";
import { ServicesProvider } from "@/hooks/useServices";

export default function LegalPage({ title, subtitle, children }) {
  return (
    <SiteContentProvider>
      <ServicesProvider>
        <div className="min-h-screen bg-background">
          <Navbar />
          <main className="py-16 sm:py-20">
            <div className="mx-auto max-w-3xl px-5">
              <div className="mb-10 border-b border-border/70 pb-8">
                <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Rechtliches</p>
                <h1 className="font-display text-3xl font-semibold text-foreground sm:text-4xl">{title}</h1>
                {subtitle && <p className="mt-3 text-sm text-muted-foreground">{subtitle}</p>}
              </div>
              <div className="space-y-6 text-[15px] leading-relaxed text-muted-foreground [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-primary/80 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_h3]:mt-6 [&_h3]:font-semibold [&_h3]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_li]:marker:text-primary [&_p]:leading-relaxed [&_strong]:text-foreground [&_ul]:space-y-1.5">
                {children}
              </div>
            </div>
          </main>
          <SiteFooter />
        </div>
      </ServicesProvider>
    </SiteContentProvider>
  );
}
