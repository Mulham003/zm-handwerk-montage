import { useEffect, useMemo, useRef, useState } from "react";
import {
  Calculator, Camera, Check, ChevronLeft, ChevronRight, Copy, Euro, Info,
  Loader2, ShieldCheck, Sparkles, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PRICE_ITEMS, UNIT_LABEL, calculateEstimate } from "@/lib/pricing";
import { INTERVIEWS, PHOTO_HINTS, buildJobsForService, defaultAnswers, fallbackQuestion } from "@/lib/interview";
import { analyzePhoto, summarizeAnalyses } from "@/lib/vision";
import { fileToDataUrl } from "@/lib/imageUpload";
import { euro } from "@/lib/slots";

const GROUPS = [...new Set(PRICE_ITEMS.map((i) => i.group))];
const MAX_PHOTOS = 4;

// Intelligenter Preis-Assistent (komplett lokal): stellt je Leistung gezielte
// Rückfragen, fordert Fotos an und analysiert sie im Browser (src/lib/vision.js).
// Der Preis selbst bleibt eine transparente Rechnung nach der Preisliste.
export default function PriceCalculator() {
  const [serviceIds, setServiceIds] = useState([]);
  const [answers, setAnswers] = useState({});
  const [stepIndex, setStepIndex] = useState(0);
  const [photos, setPhotos] = useState([]); // [{ url, analysis }]
  const [busyPhoto, setBusyPhoto] = useState(false);
  const [urgency, setUrgency] = useState("normal");
  const [location, setLocation] = useState("");
  const [materialCost, setMaterialCost] = useState("");
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);

  const steps = useMemo(() => {
    const questionSteps = serviceIds.flatMap((sid) =>
      (INTERVIEWS[sid] ? INTERVIEWS[sid] : [fallbackQuestion(sid)]).map((q) => ({ type: "question", sid, q }))
    );
    return [{ type: "services" }, ...questionSteps, { type: "fotos" }, { type: "details" }];
  }, [serviceIds]);

  const current = Math.min(stepIndex, steps.length - 1);
  const step = steps[current];
  const progress = Math.round(((current + 1) / steps.length) * 100);

  useEffect(() => {
    setStepIndex((i) => Math.min(i, steps.length - 1));
  }, [steps.length]);

  // Live-Schätzung: aktualisiert sich mit jeder Antwort
  const estimate = useMemo(() => {
    const jobs = serviceIds.flatMap((sid) => buildJobsForService(sid, answers[sid] || {}).jobs);
    if (!jobs.length) return null;
    return calculateEstimate(jobs, { urgency, location, materialCost: Number(String(materialCost).replace(",", ".")) || 0 });
  }, [serviceIds, answers, urgency, location, materialCost]);

  function toggleService(sid) {
    if (serviceIds.includes(sid)) {
      setServiceIds(serviceIds.filter((x) => x !== sid));
    } else {
      setServiceIds([...serviceIds, sid]);
      setAnswers((a) => (a[sid] ? a : { ...a, [sid]: defaultAnswers(sid) }));
    }
  }

  function setAnswer(sid, qid, value) {
    setAnswers((a) => ({ ...a, [sid]: { ...a[sid], [qid]: value } }));
  }

  async function handleFiles(e) {
    const files = Array.from(e.target.files || []).slice(0, MAX_PHOTOS - photos.length);
    if (!files.length) return;
    setBusyPhoto(true);
    try {
      for (const file of files) {
        const url = await fileToDataUrl(file);
        let analysis = null;
        try {
          analysis = await analyzePhoto(url);
        } catch {
          analysis = { tags: ["Analyse nicht möglich"], ok: true };
        }
        setPhotos((ps) => [...ps, { url, analysis }]);
      }
    } finally {
      setBusyPhoto(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function removePhoto(url) {
    setPhotos((ps) => ps.filter((p) => p.url !== url));
  }

  function buildSummary() {
    const lines = serviceIds.map((sid) => buildJobsForService(sid, answers[sid] || {}).summary);
    const foto = summarizeAnalyses(photos.map((p) => p.analysis).filter(Boolean));
    return [...lines, foto].filter(Boolean).join("\n");
  }

  function applyToBooking() {
    if (!serviceIds.length || !estimate) return;
    const firstItem = PRICE_ITEMS.find((x) => x.id === serviceIds[0]);
    const firstJobs = buildJobsForService(serviceIds[0], answers[serviceIds[0]] || {}).jobs;
    const qty = firstJobs[0]?.quantity ?? 1;
    const unit = UNIT_LABEL[PRICE_ITEMS.find((x) => x.id === firstJobs[0]?.itemId)?.type] || "";
    const draft = {
      service: firstItem?.name || "Sonstiges",
      quantity: qty ? `${String(qty).replace(".", ",")} ${unit}`.trim() : "",
      message: buildSummary(),
      photos: photos.map((p) => p.url)
    };
    try {
      sessionStorage.setItem("zmhw_calc_draft", JSON.stringify(draft));
    } catch { /* sessionStorage voll – draft trotzdem per Event übergeben */ }
    window.dispatchEvent(new CustomEvent("zmhw:apply-draft", { detail: draft }));
    document.querySelector("#termin")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function copySummary() {
    const text = `${buildSummary()}\nSchätzung: ${euro(estimate?.totalCost || 0)} (unverbindlich)`;
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => { /* Clipboard nicht verfügbar */ });
  }

  const fotoHint = PHOTO_HINTS[serviceIds[0]] || PHOTO_HINTS.default;

  return (
    <section id="rechner" className="zm-section bg-muted/40">
      <div className="mx-auto max-w-6xl px-5">
        <header className="mb-12 max-w-2xl">
          <p className="zm-eyebrow">
            <Sparkles className="h-4 w-4 text-primary" /> Preis-Assistent
          </p>
          <h2 className="zm-h2">
            Rückfragen, Foto-Check & Sofort-Schätzung
          </h2>
          <p className="zm-lead">
            Der Assistent stellt je Leistung gezielte Rückfragen und bittet um Fotos, die direkt in Ihrem Browser
            analysiert werden – daraus entsteht live eine aufgeschlüsselte Schätzung nach der Preisliste
            (Mindestbuchung 1&nbsp;h, dann je angefangene 15&nbsp;Minuten).{" "}
            <span className="font-semibold text-foreground">Anfahrt kostenlos innerhalb Berlins.</span>{" "}
            Ausnahme: Reine Besichtigung bzw. Anfahrt ohne Auftrag pauschal 50&nbsp;€ – Besichtigung 50&nbsp;€
            bis 30&nbsp;min, je weitere 10&nbsp;min +5&nbsp;€.
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6">
            {/* Fortschritt */}
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Schritt {current + 1} von {steps.length}</span>
                <span>{progress} %</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>

            {step.type === "services" && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">Was soll gemacht werden?</h3>
                  <p className="text-sm text-muted-foreground">Eine oder mehrere Leistungen auswählen – der Assistent stellt dazu Rückfragen.</p>
                </div>
                {GROUPS.map((g) => (
                  <div key={g}>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{g}</p>
                    <div className="flex flex-wrap gap-2">
                      {PRICE_ITEMS.filter((x) => x.group === g).map((x) => {
                        const active = serviceIds.includes(x.id);
                        return (
                          <button
                            key={x.id}
                            type="button"
                            onClick={() => toggleService(x.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                              active
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-background text-foreground hover:border-primary hover:text-primary"
                            }`}
                          >
                            {active && <Check className="h-3.5 w-3.5" />}
                            {x.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {step.type === "question" && (
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                  Rückfrage · {PRICE_ITEMS.find((x) => x.id === step.sid)?.name}
                </p>
                <h3 className="font-display text-lg font-semibold text-foreground">{step.q.question}</h3>

                {step.q.type === "choice" && (
                  <div className="space-y-2">
                    {step.q.options.map((opt) => {
                      const active = (answers[step.sid]?.[step.q.id] || {}) === opt || answers[step.sid]?.[step.q.id]?.label === opt.label;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setAnswer(step.sid, step.q.id, opt)}
                          className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors ${
                            active ? "border-primary bg-primary/10 text-foreground" : "border-border bg-background hover:border-primary/60"
                          }`}
                        >
                          <span>{opt.label}</span>
                          {active && <Check className="h-4 w-4 text-primary" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {step.q.type === "yesno" && (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setAnswer(step.sid, step.q.id, true)}
                      className={`rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                        answers[step.sid]?.[step.q.id] === true ? "border-primary bg-primary/10" : "border-border bg-background hover:border-primary/60"
                      }`}
                    >
                      {step.q.yesText}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAnswer(step.sid, step.q.id, false)}
                      className={`rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                        answers[step.sid]?.[step.q.id] === false ? "border-primary bg-primary/10" : "border-border bg-background hover:border-primary/60"
                      }`}
                    >
                      {step.q.noText}
                    </button>
                  </div>
                )}

                {step.q.type === "number" && (
                  <div className="space-y-2">
                    <div className="relative">
                      <Input
                        type="number"
                        min={step.q.min}
                        max={step.q.max}
                        step={["lfm", "Stunden", "m²"].includes(step.q.unit) ? 0.5 : 1}
                        value={answers[step.sid]?.[step.q.id] ?? step.q.def}
                        onChange={(e) => setAnswer(step.sid, step.q.id, e.target.value === "" ? "" : Number(e.target.value))}
                        className="pr-16"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{step.q.unit}</span>
                    </div>
                    {step.q.hint && <p className="text-xs text-muted-foreground">{step.q.hint}</p>}
                  </div>
                )}

                {step.q.type === "text" && (
                  <Textarea
                    rows={3}
                    value={answers[step.sid]?.[step.q.id] || ""}
                    onChange={(e) => setAnswer(step.sid, step.q.id, e.target.value)}
                    placeholder="Kurz beschreiben …"
                  />
                )}
              </div>
            )}

            {step.type === "fotos" && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">Foto-Check – 1 bis {MAX_PHOTOS} Fotos</h3>
                  <p className="text-sm text-muted-foreground">
                    Der Assistent bittet um Fotos: <span className="font-medium text-foreground">{fotoHint}.</span> Jedes Foto wird
                    sofort geprüft (Helligkeit, Schärfe) –{" "}
                    <span className="inline-flex items-center gap-1 font-medium text-foreground">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Analyse läuft lokal, Bilder verlassen Ihr Gerät nicht.
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {photos.map((p) => (
                    <div key={p.url} className="w-40 space-y-1.5">
                      <div className="relative h-28 w-full overflow-hidden rounded-lg border border-border">
                        <img src={p.url} alt="Auftragsfoto" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removePhoto(p.url)}
                          className="absolute right-1 top-1 rounded-full bg-foreground/80 p-1 text-background"
                          aria-label="Foto entfernen"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="space-y-1">
                        {p.analysis?.tags.map((t) => (
                          <span
                            key={t}
                            className={`block rounded px-1.5 py-0.5 text-[11px] leading-tight ${
                              p.analysis.ok ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                  {photos.length < MAX_PHOTOS && (
                    <button
                      type="button"
                      onClick={() => inputRef.current?.click()}
                      disabled={busyPhoto}
                      className="flex h-28 w-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-primary/50 bg-muted/40 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      {busyPhoto ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
                      {busyPhoto ? "Analysiere…" : "Foto hinzufügen"}
                    </button>
                  )}
                </div>
                <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
              </div>
            )}

            {step.type === "details" && (
              <div className="space-y-4">
                <h3 className="font-display text-lg font-semibold text-foreground">Zum Schluss: Ort & Dringlichkeit</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Dringlichkeit</Label>
                    <Select value={urgency} onValueChange={setUrgency}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="eilig">Eilig (+20 %)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="loc">Ihr Ort / PLZ</Label>
                    <Input id="loc" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="z. B. Müllerstraße 5, Berlin" />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="mat">Materialkosten (optional, Ihre Schätzung)</Label>
                    <Input id="mat" type="number" min="0" step="1" value={materialCost} onChange={(e) => setMaterialCost(e.target.value)} placeholder="0 € – sonst nach Verbrauch" />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  <Info className="mr-1 inline h-3.5 w-3.5" />
                  Die Schätzung rechts aktualisiert sich automatisch – kein „Berechnen"-Klick nötig.
                </p>
              </div>
            )}

            {/* Navigation */}
            <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
              {current > 0 ? (
                <button type="button" onClick={() => setStepIndex(current - 1)} className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
                  <ChevronLeft className="h-4 w-4" /> Zurück
                </button>
              ) : <span />}
              {current < steps.length - 1 && (
                <Button
                  type="button"
                  onClick={() => setStepIndex(current + 1)}
                  disabled={current === 0 && serviceIds.length === 0}
                  className="inline-flex items-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {current === steps.length - 2 ? "Fast fertig" : "Weiter"} <ChevronRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Live-Schätzung */}
          <div className="rounded-xl border border-border bg-card p-6 lg:sticky lg:top-24 lg:self-start">
            {estimate ? (
              <div>
                <h3 className="font-display text-xl font-semibold text-foreground">Ihre Schätzung – live</h3>
                <div className="mt-4 flex items-end gap-2">
                  <span className="inline-flex items-center text-4xl font-semibold text-primary"><Euro className="h-6 w-6" /></span>
                  <span className="font-display text-5xl font-semibold text-foreground">{estimate.totalCost?.toLocaleString("de-DE")}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">geschätzter Gesamtpreis · gemäß § 19 UStG wird keine Umsatzsteuer berechnet</p>

                <ul className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
                  {estimate.breakdown.map((b, idx) => (
                    <li key={idx} className="flex justify-between gap-4">
                      <span className="text-muted-foreground">{b.item}</span>
                      <span className="whitespace-nowrap font-medium">{b.cost?.toLocaleString("de-DE", { minimumFractionDigits: 2 })} €</span>
                    </li>
                  ))}
                  <li className="flex justify-between gap-4 border-t border-border pt-2 font-semibold text-primary">
                    <span>✓ Anfahrt</span>
                    <span>kostenlos</span>
                  </li>
                </ul>

                {photos.length > 0 && (
                  <div className="mt-5 border-t border-border pt-4">
                    <p className="text-sm font-semibold text-foreground">Foto-Check ({photos.length})</p>
                    <div className="mt-2 space-y-1.5">
                      {photos.map((p, i) => (
                        <div key={p.url} className="flex items-center gap-2 text-xs">
                          <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full ${p.analysis?.ok ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                            {p.analysis?.ok ? <Check className="h-3 w-3" /> : <Info className="h-3 w-3" />}
                          </span>
                          <span className="text-muted-foreground">
                            Foto {i + 1}: {(p.analysis?.tags || ["geprüft"]).join(", ")}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-[11px] text-muted-foreground">
                      Die Analyse hilft bei der Vorbereitung – der Preis bleibt nach der Preisliste kalkuliert.
                    </p>
                  </div>
                )}

                <p className="mt-4 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
                  <Info className="mr-1 inline h-3.5 w-3.5" />{estimate.notes}
                </p>

                <div className="mt-5 space-y-2">
                  <Button type="button" onClick={applyToBooking} className="w-full">
                    <Check className="mr-2 h-4 w-4" /> Termin buchen – Angaben übernehmen
                  </Button>
                  <button
                    type="button"
                    onClick={copySummary}
                    className="inline-flex w-full items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
                    {copied ? "Kopiert!" : "Angaben kopieren"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Calculator className="h-7 w-7" />
                </div>
                <p className="font-display text-lg font-semibold text-foreground">So entsteht Ihre Schätzung</p>
                <ol className="mt-5 w-full space-y-3 text-left text-sm">
                  {[
                    ["Leistung wählen", "Ein oder mehrere Gewerke auswählen."],
                    ["Rückfragen & Fotos", "Kurze Angaben, Fotos werden lokal im Browser geprüft."],
                    ["Preis live sehen", "Aufschlüsselung nach Preisliste – unverbindlich."]
                  ].map(([title, text], i) => (
                    <li key={title} className="flex gap-3">
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-primary">
                        {i + 1}
                      </span>
                      <span>
                        <span className="block font-medium text-foreground">{title}</span>
                        <span className="text-muted-foreground">{text}</span>
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
                  Mindestbuchung 1&nbsp;h, danach je angefangene 15&nbsp;Minuten · Anfahrt in Berlin kostenlos.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
