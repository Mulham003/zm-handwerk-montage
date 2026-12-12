import { useEffect, useRef, useState } from "react";
import { ExternalLink, FileDown, Loader2, Paperclip, Send, Sparkles, Undo2, X } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";
import { useServices } from "@/hooks/useServices";
import { handleCommand, greeting, hasUndo } from "@/lib/aiAdmin";
import { analyzePhoto } from "@/lib/vision";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const CHAT_KEY = "zmhw_assistant_chat";
const QUICK = ["hilfe", "brief", "termine heute", "offene anfragen", "verlauf", "wetter", "مساعدة"];
const AR_RE = /[\u0600-\u06FF]/;

function loadChat() {
  try {
    return JSON.parse(localStorage.getItem(CHAT_KEY) || "[]") || [];
  } catch {
    return [];
  }
}

function saveChat(list) {
  try {
    localStorage.setItem(CHAT_KEY, JSON.stringify(list.slice(-60)));
  } catch {
    // ignore
  }
}

/** Druckfenster mit Auftrags-/Materialliste → Browser-Druckdialog → »Als PDF speichern«. */
function openPrintWindow({ title, html }) {
  const w = window.open("", "_blank", "width=820,height=900");
  if (!w) return;
  const css = [
    "body{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#222;max-width:760px;margin:32px auto;padding:0 24px;}",
    "h1{font-size:20px;border-bottom:2px solid #c9a44c;padding-bottom:8px;}",
    "table{width:100%;border-collapse:collapse;font-size:13px;}",
    "th{background:#f3ede0;text-align:left;padding:8px;border-bottom:2px solid #c9a44c;}",
    "td{padding:8px;border-bottom:1px solid #e5e0d4;vertical-align:top;}",
    "td.n{width:30px;color:#8a7b52;} td.ca{white-space:nowrap;width:100px;} td.link{font-size:11px;color:#555;word-break:break-all;}",
    "p.tip{background:#fdf6e3;border-left:4px solid #c9a44c;padding:10px 14px;font-size:13px;}",
    "p.meta{color:#777;font-size:11px;margin-top:18px;}",
    ".noprint{display:none}",
    "@media print{ .noprint{display:block} .no-print{display:none} }"
  ].join("");
  w.document.write(
    `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${title}</title><style>${css}</style></head><body>` +
      `<div class="no-print" style="text-align:center;margin:0 0 14px"><button onclick="window.print()" style="padding:8px 18px;background:#c9a44c;border:0;border-radius:8px;color:#fff;font-size:13px;cursor:pointer">🖨 Drucken / Als PDF speichern</button></div>` +
      html +
      `</body></html>`
  );
  w.document.close();
  setTimeout(() => {
    try {
      w.focus();
    } catch {
      // ignore
    }
  }, 400);
}

// Persönliche Super-Assistentin im Admin: läuft komplett lokal im Browser
// (kein Server), versteht Deutsch und Arabisch (Antwort mit RTL-Anzeige) und
// führt direkt aus: Website-Änderungen (mit Versions-Snapshot + GitHub-Backup),
// Termine, Auftrags-Erklärungen, Recherche, Anleitungen, Notizen.
export default function AdminAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => loadChat());
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [undoable, setUndoable] = useState(hasUndo());
  const fileRef = useRef(null);
  const { content, save } = useSiteContent();
  const { services, updateService, addService, removeService } = useServices();
  const endRef = useRef(null);

  // Begrüßung beim ersten Öffnen (einmalig, danach Chat-Verlauf)
  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: "assistant", text: greeting(), links: [], ts: Date.now() }]);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    saveChat(messages);
    if (open) {
      requestAnimationFrame(() => endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" }));
    }
  }, [messages.length, open]);

  // handleCommand ist async (Recherche/Backup brauchen Netz); Antwort kann
  // reply + links (klickbare Buttons) + reload-Flag enthalten.
  async function send(text) {
    const t = String(text || "").trim();
    if (!t || busy) return;
    const withUser = [...messages, { role: "user", text: t, links: [], ts: Date.now() }];
    setMessages(withUser);
    setInput("");
    setBusy(true);
    let res;
    try {
      res = await handleCommand(t, { content, services, saveContent: save, updateService, addService, removeService });
    } catch (err) {
      res = { reply: "Ups – da ist mir ein Fehler unterlaufen: " + (err?.message || "unbekannt") };
    }
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        text: res?.reply || "…",
        links: Array.isArray(res?.links) ? res.links : [],
        pdf: res?.pdf || null,
        ts: Date.now()
      }
    ]);
    setBusy(false);
    setUndoable(hasUndo());
    // Reiter öffnen: Admin.jsx hört auf dieses Event und öffnet den Dialog
    if (res?.openPanel) {
      window.dispatchEvent(new CustomEvent("zm-open-panel", { detail: res.openPanel }));
    }
    // Bei Preis-/Site-Änderungen: sicherer Reload nach 3 s (Commit vor Reload abschließen)
    if (res?.reload) {
      setTimeout(() => window.location.reload(), 3000);
    }
  }

  /** 📎 Foto anhängen → lokaler Foto-Check (Helligkeit/Schärfe), ohne Server. */
  async function handlePhoto(e) {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true);
    let dataUrl;
    try {
      dataUrl = await new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = () => reject(new Error("Datei konnte nicht gelesen werden."));
        r.readAsDataURL(f);
      });
    } catch (err) {
      setBusy(false);
      setMessages((prev) => [...prev, { role: "assistant", text: "Das Foto konnte ich nicht lesen: " + (err?.message || "unbekannt"), links: [], ts: Date.now() }]);
      return;
    }
    setMessages((prev) => [...prev, { role: "user", text: "📷 Foto angehängt", image: dataUrl, links: [], ts: Date.now() }]);
    let a = null;
    try {
      a = await analyzePhoto(dataUrl);
    } catch {
      a = null;
    }
    const reply = a
      ? `📷 **Foto-Check** – ${a.ok ? "gut verwertbar 👍" : "bitte verbessern 👎"}\nAuflösung: ${a.resolution} (${a.aspect})\nHelligkeit ${a.brightness}/255 · Schärfe ${a.sharpness} · Sättigung ${Math.round((a.saturation || 0) * 100)} %\n` +
        a.tags.map((tg) => `• ${tg}`).join("\n")
      : "Das Foto konnte ich nicht lesen – bitte als JPG/PNG nochmal senden.";
    setMessages((prev) => [...prev, { role: "assistant", text: reply, links: [], ts: Date.now() }]);
    setBusy(false);
  }

  return (
    <>
      {/* Floating-Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-zm-ltr
        className={`fixed bottom-5 right-5 z-[70] inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-3 text-sm font-semibold text-background shadow-lg transition-all hover:shadow-xl ${open ? "hidden" : ""}`}
      >
        <Sparkles className="h-4 w-4 text-primary" /> Super-Assistent
      </button>

      {/* Chat-Panel */}
      {open && (
        <div data-zm-ltr className="fixed bottom-5 right-5 z-[70] flex h-[600px] max-h-[85vh] w-[min(420px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
          <div className="flex items-center justify-between border-b border-border bg-foreground px-4 py-3 text-background">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4 text-primary" /> Super-Assistent
              <span className="rounded-full bg-background/15 px-2 py-0.5 text-[10px] font-medium text-background/70">lokal · DE/AR</span>
            </div>
            <div className="flex items-center gap-1">
              {undoable && (
                <button
                  type="button"
                  onClick={() => send("rückgängig")}
                  title="Letzte Änderung zurücknehmen"
                  className="rounded-md p-1.5 text-background/80 transition-colors hover:bg-background/10 hover:text-primary"
                >
                  <Undo2 className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1.5 text-background/80 transition-colors hover:bg-background/10"
                aria-label="Schließen"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((m, i) => {
              const rtl = AR_RE.test(m.text || "");
              return (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    dir={rtl ? "rtl" : "ltr"}
                    className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === "user" ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-muted text-foreground"
                    }`}
                  >
                    {m.image && <img src={m.image} alt="Anhang" className="mt-1 max-h-56 w-full rounded-lg object-cover" />}
                    {m.text}
                    {Array.isArray(m.links) && m.links.length > 0 && (
                      <div className="mt-2 flex flex-col gap-1.5">
                        {m.links.map((l, j) => (
                          <a
                            key={j}
                            href={l.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-between gap-2 rounded-lg border border-primary/40 bg-background px-2.5 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                          >
                            <span className="truncate">{l.label}</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          </a>
                        ))}
                      </div>
                    )}
                    {m.pdf && (
                      <button
                        type="button"
                        onClick={() => openPrintWindow(m.pdf)}
                        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                      >
                        <FileDown className="h-3.5 w-3.5" /> Als PDF speichern
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            {busy && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-muted px-3.5 py-2.5 text-sm text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> arbeitet …
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-border px-3 pb-3 pt-2">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {QUICK.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  disabled={busy}
                  className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {q}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2"
            >
              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={() => fileRef.current && fileRef.current.click()}
                disabled={busy}
                aria-label="Foto anhängen"
                title="Foto anhängen (lokaler Foto-Check)"
              >
                <Paperclip className="h-4 w-4" />
              </Button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePhoto} />
              <Input
                dir="auto"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="z. B. setze montage auf 75 · موعد غداً الساعة 10"
                disabled={busy}
              />
              <Button type="submit" size="icon" disabled={busy || !input.trim()} aria-label="Senden">
                <Send className="h-4 w-4" />
              </Button>
            </form>
            <p className="mt-2 text-[10px] leading-tight text-muted-foreground">
              Läuft lokal in deinem Browser · Buchungsdaten verlassen dieses Gerät nie · Website-Änderungen werden als lokale Version gespeichert und (mit Token) automatisch auf GitHub gesichert.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
