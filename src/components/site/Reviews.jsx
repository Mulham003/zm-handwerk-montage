import { Star, Quote } from "lucide-react";
import { useReviews } from "@/hooks/useReviews";

function Stars({ count }) {
  return (
    <div className="flex gap-0.5">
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
    <section id="bewertungen" className="border-t border-border/70 bg-card/30 py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-12 max-w-2xl">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Kundenstimmen</p>
          <h2 className="font-display text-3xl font-semibold text-foreground sm:text-4xl">
            Was meine Kunden sagen
          </h2>
          {reviews.length > 0 && (
            <div className="mt-4 flex items-center gap-3">
              <Stars count={Math.round(avg)} />
              <span className="text-sm text-muted-foreground">
                {avg.toFixed(1)} / 5 · {reviews.length} Bewertungen
              </span>
            </div>
          )}
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <figure
              key={r.id || r.name}
              className="flex flex-col rounded-xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="mb-3 flex items-center justify-between">
                <Stars count={r.rating} />
                <Quote className="h-7 w-7 text-secondary/30" />
              </div>
              <blockquote className="flex-1 text-sm leading-relaxed text-foreground/90">
                „{r.text}"
              </blockquote>
              <figcaption className="mt-4 border-t border-border/60 pt-3">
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