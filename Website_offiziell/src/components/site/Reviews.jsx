import { Star, Quote } from "lucide-react";
import { useReviews } from "@/hooks/useReviews";

function Stars({ count }) {
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${count} von 5 Sternen`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${i < count ? "fill-primary text-primary" : "text-border"}`}
        />
      ))}
    </div>
  );
}

export default function Reviews() {
  const { reviews, loading } = useReviews();

  if (!loading && reviews.length === 0) return null;

  const avg = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  return (
    <section id="bewertungen" className="zm-section bg-card/40">
      <div className="mx-auto max-w-6xl px-5">
        <header className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="zm-eyebrow">Kundenstimmen</p>
            <h2 className="zm-h2">Was meine Kunden sagen</h2>
            <p className="zm-lead">
              Bewertungen aus meinem MyHammer-Profil, im Wortlaut übernommen – veröffentlicht werden
              die Aufträge mit 4 und 5 Sternen.
            </p>
          </div>

          {reviews.length > 0 && (
            <div className="flex items-center gap-4 rounded-xl border border-border bg-background px-5 py-4">
              <span className="font-display text-4xl font-semibold leading-none text-foreground tabular-nums">
                {avg.toFixed(1).replace(".", ",")}
              </span>
              <div>
                <Stars count={Math.round(avg)} />
                <p className="mt-1 text-xs text-muted-foreground">
                  {reviews.length} Bewertungen · MyHammer
                </p>
              </div>
            </div>
          )}
        </header>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.id || r.name} className="zm-card flex h-full flex-col p-5">
              <div className="mb-3 flex items-center justify-between">
                <Stars count={r.rating} />
                <Quote className="h-6 w-6 text-primary/25" />
              </div>
              <blockquote className="flex-1 text-sm leading-relaxed text-foreground/85">
                „{r.text}“
              </blockquote>
              <figcaption className="mt-4 border-t border-border/70 pt-3">
                <p className="font-display text-base font-semibold text-foreground">{r.name}</p>
                <p className="text-xs text-muted-foreground">
                  {r.service}{r.service && r.location ? " · " : ""}{r.location}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
