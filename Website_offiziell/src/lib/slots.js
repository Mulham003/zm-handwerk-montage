// Arbeitszeit Montag–Sonntag 08:00–19:00 Uhr
export const SLOT_STARTS = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00"];
export const DAY_END = "19:00";

export function slotEnd(start) {
  const [h, m] = start.split(":").map(Number);
  const end = String(h + 2).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  return end > DAY_END ? DAY_END : end;
}

export function slotLabel(start) {
  return start + "–" + slotEnd(start);
}

export function isoDate(d) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split("T")[0];
}

export function addDays(dateStr, days) {
  const d = new Date(dateStr + "T12:00:00");
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

export function mondayOf(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  const day = (d.getDay() + 6) % 7;
  return addDays(dateStr, -day);
}

export function weekDays(monday) {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

const DAY_NAMES = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

export function dayName(dateStr, short = false) {
  const n = DAY_NAMES[new Date(dateStr + "T12:00:00").getDay()];
  return short ? n.slice(0, 2) : n;
}

export function formatDateDe(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T12:00:00");
  return `${dayName(dateStr)}, ${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
}

export function shortDate(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`;
}

export function isPastSlot(dateStr, slot) {
  return new Date(`${dateStr}T${slot}:00`).getTime() < Date.now();
}

export function euro(n) {
  return Number(n || 0).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
}