import { useState } from "react";
import { Pencil, Loader2, Upload, X } from "lucide-react";
import { useAdminEdit } from "@/hooks/useAdminEdit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Image } from "@/components/ui/image";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { fileToDataUrl } from "@/lib/imageUpload";

/**
 * Wraps a section and shows a pencil (admins only) to edit the section's fields inline.
 * fields: [{ key, label, type?: 'text'|'textarea'|'image'|'number' }]
 * initialData: object with current field values
 * onSave: async (updates) => {}  — receives changed fields
 */
export default function EditableSection({ title, fields, initialData, onSave, children, className }) {
  const editable = useAdminEdit();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialData);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  if (!editable) return children;

  function openEdit() {
    setForm(initialData);
    setError("");
    setOpen(true);
  }

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function uploadImage(file) {
    if (!file) return;
    setUploading(true);
    try {
      return await fileToDataUrl(file);
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      // only send changed fields
      const updates = {};
      for (const f of fields) {
        if (form[f.key] !== initialData[f.key]) updates[f.key] = form[f.key];
      }
      await onSave(updates, form);
      setOpen(false);
    } catch (err) {
      setError(err?.message || "Speichern fehlgeschlagen");
    } finally {
      setSaving(false);
    }
  }

  const pencil = (
    <button
      type="button"
      onClick={openEdit}
      className="zm-edit-pencil absolute right-3 top-3 z-30 inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-2 ring-background transition hover:bg-primary/90"
      title={`${title || "Bereich"} bearbeiten`}
    >
      <Pencil className="h-4 w-4" />
    </button>
  );

  return (
    <>
      <div className={`relative ${className || ""}`}>
        {children}
        {pencil}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{title || "Bereich"} bearbeiten</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4">
            {fields.map((f) => (
              <div key={f.key} className="space-y-1.5">
                <Label>{f.label}</Label>
                {f.type === "textarea" ? (
                  <Textarea
                    rows={f.rows || 3}
                    value={form[f.key] || ""}
                    onChange={(e) => set(f.key, e.target.value)}
                  />
                ) : f.type === "image" ? (
                  <div className="flex items-center gap-3">
                    {form[f.key] ? (
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border">
                        <Image src={form[f.key]} alt={f.label} className="h-full w-full" fittingType="fit" />
                        <button
                          type="button"
                          onClick={() => set(f.key, "")}
                          className="absolute -right-1 -top-1 rounded-full bg-destructive p-0.5 text-destructive-foreground shadow"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="h-12 w-12 shrink-0 rounded-lg border border-dashed border-border" />
                    )}
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium hover:bg-accent">
                      {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                      {uploading ? "Lädt…" : "Bild hochladen"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const url = await uploadImage(e.target.files?.[0]);
                          if (url) set(f.key, url);
                        }}
                      />
                    </label>
                  </div>
                ) : (
                  <Input
                    type={f.type === "number" ? "number" : "text"}
                    value={form[f.key] ?? ""}
                    onChange={(e) => set(f.key, e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={saving}>
              Abbrechen
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Speichern…</> : "Speichern"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}