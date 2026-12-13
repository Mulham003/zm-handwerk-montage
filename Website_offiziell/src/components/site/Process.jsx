const STEPS = [
  { n: 1, title: "Anfrage & Kalkulation", desc: "Sie beschreiben Ihr Vorhaben – per Formular oder Preisrechner. Sie erhalten sofort eine faire Vorkalkulation nach der Preisliste." },
  { n: 2, title: "Termin & Besichtigung", desc: "Wir vereinbaren einen Termin. Bei Bedarf folgt eine Vor-Ort-Besichtigung: 50 € inkl. Anfahrt für die ersten 30 min – jede weitere angefangene 10 min +5 €." },
  { n: 3, title: "Ausführung & Abnahme", desc: "Saubere, termingerechte Ausführung. Übergabe und Abnahme erst, wenn Sie zufrieden sind." }
];

export default function Process() {
  return (
    <section id="ablauf" className="zm-section bg-muted/30">
      <div className="mx-auto max-w-6xl px-5">
        <header className="mb-12 max-w-2xl">
          <p className="zm-eyebrow">So arbeiten wir</p>
          <h2 className="zm-h2">In drei Schritten zum fertigen Auftrag</h2>
          <p className="zm-lead">
            Kein Rätselraten und keine Überraschung auf der Rechnung: Sie wissen vorher, was gemacht wird
            und was es kostet.
          </p>
        </header>

        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="zm-card flex h-full flex-col p-6">
              <span className="font-display text-4xl font-semibold leading-none text-primary/70 tabular-nums">
                {s.n}
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold text-foreground">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
