import { useRef, useState } from "react";
import { Camera, Loader2, X } from "lucide-react";
import { Image } from "@/components/ui/image";
import { fileToDataUrl } from "@/lib/imageUpload";

// Lokaler Foto-Upload: Bilder werden im Browser verkleinert und als DataURL
// mit der Buchung gespeichert (früher Base44-Upload).
export default function PhotoUpload({ photos, onChange, max = 4 }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  async function handleFiles(e) {
    const files = Array.from(e.target.files || []).slice(0, max - photos.length);
    if (!files.length) return;
    setBusy(true);
    try {
      const urls = [];
      for (const file of files) {
        urls.push(await fileToDataUrl(file));
      }
      onChange([...photos, ...urls]);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {photos.map((p) => (
          <div key={p} className="relative h-24 w-24 overflow-hidden rounded-lg border border-border">
            <Image src={p} alt="Foto" className="h-full w-full" />
            <button
              type="button"
              onClick={() => onChange(photos.filter((x) => x !== p))}
              className="absolute right-1 top-1 rounded-full bg-foreground/80 p-1 text-background"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        {photos.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-primary/50 bg-muted/40 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
            {busy ? "Lädt…" : "Foto"}
          </button>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
      <p className="mt-2 text-xs text-muted-foreground">
        Fotos helfen bei der Aufwandseinschätzung am Telefon (max. {max}).
      </p>
    </div>
  );
}
