const STEPS = [
  { n: "01", title: "Anfrage & Kalkulation", desc: "Sie beschreiben Ihr Vorhaben – per Formular oder Preisrechner. Sie erhalten sofort eine faire Vorkalkulation nach der Preisliste." },
  { n: "02", title: "Termin & Besichtigung", desc: "Wir vereinbaren einen Termin. Bei Bedarf folgt eine Vor-Ort-Besichtigung: 50 € inkl. Anfahrt für die ersten 30 min – jede weitere angefangene 10 min +5 €." },
  { n: "03", title: "Ausführung & Abnahme", desc: "Saubere, termingerechte Ausführung. Übergabe und Abnahme erst, wenn Sie zufrieden sind." }
];

export default function Process() {
  return (
    <section id="ablauf" className="border-t border-border/70 bg-background py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-12 max-w-2xl">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">So arbeiten wir</p>
          <h2 className="font-display text-3xl font-semibold text-foreground sm:text-4xl">In drei Schritten zum fertigen Auftrag</h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <div key={s.n} className="relative rounded-xl border border-border bg-card p-7">
              <span className="font-display text-5xl font-semibold text-secondary/40">{s.n}</span>
              <h3 className="mt-3 font-display text-xl font-semibold text-foreground">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
              {i < STEPS.length - 1 && (
                <div className="absolute right-0 top-1/2 hidden h-px w-6 -translate-y-1/2 translate-x-full bg-primary/40 md:block" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}