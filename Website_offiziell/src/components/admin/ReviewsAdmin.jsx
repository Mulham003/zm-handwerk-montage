import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus, Trash2, Pencil, Save, X, Star } from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { useServices } from "@/hooks/useServices";
import { reviewsStore } from "@/lib/store";

const empty = { name: "", location: "", service: "", rating: 5, text: "", order: 0 };

export default function ReviewsAdmin() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const { services } = useServices();

  async function load() {
    setLoading(true);
    try {
      setReviews([...reviewsStore.all()].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  function startNew() { setEditing("new"); setForm(empty); setMsg(""); }
  function startEdit(r) {
    setEditing(r.id);
    setForm({
      name: r.name, location: r.location || "", service: r.service || "",
      rating: r.rating ?? 5, text: r.text || "", order: r.order ?? 0
    });
    setMsg("");
  }
  function cancel() { setEditing(null); setForm(empty); setMsg(""); }

  async function save(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.text.trim()) { setMsg("Name und Text fehlen."); return; }
    setSaving(true); setMsg("");
    try {
      const payload = { ...form, rating: Number(form.rating) || 5, order: Number(form.order) || 0 };
      if (editing === "new") {
        reviewsStore.create(payload);
      } else {
        reviewsStore.update(editing, payload);
      }
      cancel();
      await load();
    } catch (err) {
      setMsg("Fehler: " + (err?.message || "Speichern fehlgeschlagen"));
    } finally {
      setSaving(false);
    }
  }

  async function remove(r) {
    if (!confirm(`Bewertung von „${r.name}" wirklich entfernen?`)) return;
    try {
      reviewsStore.remove(r.id);
      await load();
    } catch (err) {
      setMsg("Fehler: " + (err?.message || "Löschen fehlgeschlagen"));
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Kundenbewertungen auf der Startseite verwalten.</p>
        {editing === null && (
          <Button onClick={startNew}><Plus className="mr-2 h-4 w-4" /> Bewertung hinzufügen</Button>
        )}
      </div>

      {editing !== null && (
        <form onSubmit={save} className="space-y-4 rounded-xl border border-primary/40 bg-card p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Kundenname *</Label>
              <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="z. B. Familie Becker" />
            </div>
            <div className="space-y-1.5">
              <Label>Ort</Label>
              <Input value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="z. B. Berlin-Reinickendorf" />
            </div>
            <div className="space-y-1.5">
              <Label>Leistung</Label>
              <Select value={form.service} onValueChange={(v) => set("service", v)}>
                <SelectTrigger><SelectValue placeholder="Leistung wählen (optional)" /></SelectTrigger>
                <SelectContent>
                  {services.map((s) => (
                    <SelectItem key={s.id || s.name} value={s.name}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Sterne</Label>
              <Select value={String(form.rating)} onValueChange={(v) => set("rating", Number(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <SelectItem key={n} value={String(n)}>{n} Sterne</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Reihenfolge</Label>
              <Input type="number" value={form.order} onChange={(e) => set("order", e.target.value)} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Bewertungstext *</Label>
              <Textarea rows={3} value={form.text} onChange={(e) => set("text", e.target.value)} placeholder="Was hat der Kunde gesagt?" />
            </div>
          </div>
          {msg && <p className="text-sm text-destructive">{msg}</p>}
          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Speichern…</> : <><Save className="mr-2 h-4 w-4" /> Speichern</>}
            </Button>
            <Button type="button" variant="outline" onClick={cancel}><X className="mr-2 h-4 w-4" /> Abbrechen</Button>
          </div>
        </form>
      )}

      <div className="grid gap-3">
        {reviews.length === 0 && !loading && (
          <p className="text-sm text-muted-foreground">Noch keine Bewertungen angelegt.</p>
        )}
        {reviews.map((r) => (
          <div key={r.id} className="flex items-start gap-4 rounded-lg border border-border bg-card p-4">
            <div className="flex gap-0.5 pt-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-primary text-primary" : "text-border"}`} />
              ))}
            </div>
            <div className="flex-1">
              <p className="font-display font-semibold text-foreground">{r.name}</p>
              <p className="text-sm text-muted-foreground">{r.text}</p>
              <p className="mt-1 text-xs text-muted-foreground">{r.service}{r.service && r.location ? " · " : ""}{r.location}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => startEdit(r)}><Pencil className="h-4 w-4" /></Button>
              <Button size="sm" variant="outline" onClick={() => remove(r)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}