import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function CancelPolicyDialog({ open, onOpenChange, onConfirm, loading }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-primary" /> Stornierungsbedingungen
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>Bitte bestätigen Sie vor der Buchung unsere Bedingungen:</p>
          <ul className="space-y-2 rounded-lg border border-primary/30 bg-muted/40 p-4">
            <li>• Termine müssen <strong className="text-foreground">spätestens 24 Stunden vorher</strong> storniert werden.</li>
            <li>• Bei kurzfristigerer Absage wird eine Gebühr von <strong className="text-foreground">25 €</strong> berechnet.</li>
            <li>• Ist vor Ort niemand anzutreffen oder liegt kein Auftrag vor, wird eine <strong className="text-foreground">Anfahrtspauschale von 50 €</strong> fällig (die Anfahrt ist bei Aufträgen kostenlos).</li>
          </ul>
          <p>Die Stornierung ist bequem über Ihren Termin-Link möglich – bitte informieren Sie uns zusätzlich kurz telefonisch oder per E-Mail.</p>
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Zurück</Button>
          <Button onClick={onConfirm} disabled={loading}>
            {loading ? "Wird gesendet…" : "Akzeptieren & verbindlich buchen"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}