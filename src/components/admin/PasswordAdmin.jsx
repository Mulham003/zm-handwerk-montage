import { useState } from "react";
import { KeyRound, ShieldCheck, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setAdminPassword, hasPasswordOverride } from "@/lib/auth";

// Passwort ändern (nur im Admin, nur für diesen Browser gespeichert):
// löst das »Standard-Passwort im Quellcode«-Problem – das neue Passwort liegt
// verschlüsselt (Salt + 6000×SHA-256) NUR in deinem localStorage, niemals online.

const ERRORS = {
  "wrong-current": ["Aktuelles Passwort stimmt nicht.", "كلمة السر الحالية خاطئة."],
  "too-short": ["Neues Passwort zu kurz (mind. 8 Zeichen).", "كلمة السر الجديدة قصيرة (8 أحرف على الأقل)."],
  storage: ["Konnte nicht gespeichert werden.", "لم يمكن الحفظ."]
};

export default function PasswordAdmin() {
  const [current, setCurrent] = useState("");
  const [pw1, setPw1] = useState("");
  const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState(null); // { ok, de, ar }
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setMsg(null);
    if (pw1 !== pw2) {
      setMsg({ ok: false, de: "Neue Passwörter stimmen nicht überein.", ar: "كلمتا السر غير متطابقتين." });
      return;
    }
    setBusy(true);
    const res = setAdminPassword(current, pw1);
    setBusy(false);
    if (res.ok) {
      setMsg({ ok: true, de: "✔ Passwort geändert für diesen Browser.", ar: "✔ تم تغيير كلمة السر لهذا المتصفح." });
      setCurrent(""); setPw1(""); setPw2("");
    } else {
      const e0 = ERRORS[res.error] || ["Fehler.", "خطأ."];
      setMsg({ ok: false, de: e0[0], ar: e0[1] });
    }
  }

  const inputCls = "h-10";

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground flex gap-2" dir="auto">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          Das neue Passwort gilt in <b>diesem Browser/Gerät</b> (verschlüsselt gespeichert, nie im Code). Gilt danach
          kein Standard-Passwort mehr – auf anderen Geräten bitte dort ebenfalls »Passwort« ändern.
          <br />كلمة السر الجديدة تعمل في هذا المتصفح فقط، محفوظة مشفّرة ولا تُرفع أبداً. على أي جهاز آخر غيّرها هناك أيضاً.
        </span>
      </div>

      <div className="space-y-2">
        <Label htmlFor="pw-cur">Aktuelles Passwort · كلمة السر الحالية</Label>
        <Input id="pw-cur" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className={inputCls} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="pw-new">Neues Passwort · كلمة سر جديدة (mind. 8 Zeichen)</Label>
        <Input id="pw-new" type="password" autoComplete="new-password" value={pw1} onChange={(e) => setPw1(e.target.value)} className={inputCls} required minLength={8} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="pw-new2">Wiederholen · إعادة</Label>
        <Input id="pw-new2" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} className={inputCls} required minLength={8} />
      </div>

      {msg && (
        <div dir="auto" className={`rounded-md px-3 py-2 text-sm ${msg.ok ? "bg-green-600/10 text-green-700" : "bg-destructive/10 text-destructive"}`}>
          <span className="block">{msg.de}</span>
          <span className="block">{msg.ar}</span>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        {hasPasswordOverride() ? (
          <span className="inline-flex items-center gap-1 text-xs text-green-700"><ShieldCheck className="h-3.5 w-3.5" /> Eigenes Passwort aktiv</span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><KeyRound className="h-3.5 w-3.5" /> Standard-Passwort aktiv</span>
        )}
        <Button type="submit" disabled={busy}>{busy ? "…" : "Passwort ändern"}</Button>
      </div>
    </form>
  );
}
