import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SLOT_STARTS, slotLabel, dayName, shortDate, weekDays, isPastSlot } from "@/lib/slots";

export default function SlotCalendar({ monday, onShift, availability, selected, onSelect }) {
  const days = weekDays(monday);
  const { loading, isTaken, blockedDays } = availability;

  return (
    <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => onShift(-7)}>
          <ChevronLeft className="h-4 w-4" /> Vorherige
        </Button>
        <span className="text-sm font-semibold text-foreground">
          {shortDate(days[0])} – {shortDate(days[days.length - 1])}
        </span>
        <Button variant="outline" size="sm" onClick={() => onShift(7)}>
          Nächste <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {days.map((date) => {
            const dayBlocked = blockedDays.includes(date);
            return (
              <div key={date} className="rounded-lg border border-border/70 bg-background p-3">
                <div className="mb-2 flex items-baseline justify-between">
                  <span className="font-semibold text-foreground">{dayName(date)}</span>
                  <span className="text-xs text-muted-foreground">{shortDate(date)}</span>
                </div>
                {dayBlocked ? (
                  <p className="py-3 text-center text-xs text-muted-foreground">Keine Termine verfügbar</p>
                ) : (
                  <div className="grid gap-1.5">
                    {SLOT_STARTS.map((slot) => {
                      const taken = isTaken(date, slot);
                      const past = isPastSlot(date, slot);
                      const isSelected = selected?.date === date && selected?.slot === slot;
                      const disabled = taken || past;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={disabled}
                          onClick={() => onSelect({ date, slot })}
                          className={
                            isSelected
                              ? "rounded-md border border-primary bg-primary px-2 py-1.5 text-xs font-semibold text-primary-foreground"
                              : disabled
                              ? "cursor-not-allowed rounded-md border border-border bg-muted/60 px-2 py-1.5 text-xs text-muted-foreground line-through"
                              : "rounded-md border border-primary/40 bg-card px-2 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/10"
                          }
                        >
                          {slotLabel(slot)} {taken ? "· belegt" : past ? "· vorbei" : ""}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded border border-primary/40 bg-card" /> frei</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded border border-border bg-muted" /> belegt</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-primary" /> ausgewählt</span>
      </div>
    </div>
  );
}