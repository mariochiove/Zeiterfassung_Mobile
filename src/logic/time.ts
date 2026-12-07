import type { Entry, Pause, Status } from '../types';

export const MINUTE = 60 * 1000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

// ---------------------------------------------------------------------------
// Rechnen mit Einträgen
// ---------------------------------------------------------------------------

/** Pausendauer eines Eintrags in ms. Eine laufende Pause zählt bis `now`. */
export function pauseMs(entry: Entry, now: number): number {
  return entry.pauses.reduce((sum, p) => sum + Math.max(0, (p.end ?? now) - p.start), 0);
}

/** Reine Arbeitszeit eines Eintrags (ohne Pausen) in ms. */
export function workedMs(entry: Entry, now: number): number {
  const end = entry.end ?? now;
  return Math.max(0, end - entry.start - pauseMs(entry, now));
}

/** Der Eintrag, der gerade läuft (noch nicht ausgestempelt), falls vorhanden. */
export function runningEntry(entries: Entry[]): Entry | undefined {
  return entries.find((e) => e.end === null);
}

export function activePause(entry: Entry | undefined): Pause | undefined {
  if (!entry) return undefined;
  const last = entry.pauses[entry.pauses.length - 1];
  return last && last.end === null ? last : undefined;
}

export function getStatus(entries: Entry[]): Status {
  const running = runningEntry(entries);
  if (!running) return 'idle';
  return activePause(running) ? 'paused' : 'working';
}

// ---------------------------------------------------------------------------
// Aktionen: geben immer eine neue Liste zurück (die alte bleibt unverändert)
// ---------------------------------------------------------------------------

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function startWork(entries: Entry[], now: number): Entry[] {
  if (runningEntry(entries)) return entries;
  return [...entries, { id: newId(), start: now, end: null, pauses: [], note: '' }];
}

/** Ausstempeln. Eine laufende Pause wird dabei automatisch beendet. */
export function stopWork(entries: Entry[], now: number): Entry[] {
  return entries.map((e) =>
    e.end === null
      ? { ...e, end: now, pauses: e.pauses.map((p) => (p.end === null ? { ...p, end: now } : p)) }
      : e,
  );
}

export function startPause(entries: Entry[], now: number): Entry[] {
  return entries.map((e) =>
    e.end === null && !activePause(e) ? { ...e, pauses: [...e.pauses, { start: now, end: null }] } : e,
  );
}

export function endPause(entries: Entry[], now: number): Entry[] {
  return entries.map((e) =>
    e.end === null ? { ...e, pauses: e.pauses.map((p) => (p.end === null ? { ...p, end: now } : p)) } : e,
  );
}

/** Fügt einen Eintrag hinzu oder ersetzt einen mit gleicher id. Sortiert nach Startzeit. */
export function upsertEntry(entries: Entry[], entry: Entry): Entry[] {
  const others = entries.filter((e) => e.id !== entry.id);
  return [...others, entry].sort((a, b) => a.start - b.start);
}

export function deleteEntry(entries: Entry[], id: string): Entry[] {
  return entries.filter((e) => e.id !== id);
}

// ---------------------------------------------------------------------------
// Tage und Wochen (lokale Zeit). Ein Eintrag gehört zu dem Tag, an dem er beginnt.
// ---------------------------------------------------------------------------

export function startOfDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function addDays(dayStart: number, days: number): number {
  const d = new Date(dayStart);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

/** Montag 00:00 der Woche, in der `t` liegt. */
export function startOfWeek(t: number): number {
  const day = startOfDay(t);
  const weekday = (new Date(day).getDay() + 6) % 7; // Montag = 0
  return addDays(day, -weekday);
}

export function entriesOfDay(entries: Entry[], dayStart: number): Entry[] {
  const next = addDays(dayStart, 1);
  return entries.filter((e) => e.start >= dayStart && e.start < next).sort((a, b) => a.start - b.start);
}

export function totalOfDay(entries: Entry[], dayStart: number, now: number): number {
  return entriesOfDay(entries, dayStart).reduce((sum, e) => sum + workedMs(e, now), 0);
}

/** Die 7 Tage (Mo–So) einer Woche mit ihrer Arbeitszeit. */
export function weekSummary(entries: Entry[], weekStart: number, now: number) {
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(weekStart, i);
    return { day, total: totalOfDay(entries, day, now) };
  });
}

// ---------------------------------------------------------------------------
// Anzeige
// ---------------------------------------------------------------------------

const pad = (n: number) => String(n).padStart(2, '0');

/** 27000000 → "7:30" (Stunden:Minuten) */
export function formatDuration(ms: number): string {
  const totalMin = Math.floor(ms / MINUTE);
  return `${Math.floor(totalMin / 60)}:${pad(totalMin % 60)}`;
}

/** Laufende Uhr mit Sekunden: "1:05:09" */
export function formatClock(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  return `${h}:${pad(m)}:${pad(totalSec % 60)}`;
}

/** Uhrzeit "07:30" */
export function formatTime(t: number): string {
  const d = new Date(t);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const WEEKDAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const WEEKDAYS_LONG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

export function weekdayShort(t: number): string {
  return WEEKDAYS[new Date(t).getDay()];
}

/** "Montag, 07.12." */
export function formatDayLong(t: number): string {
  const d = new Date(t);
  return `${WEEKDAYS_LONG[d.getDay()]}, ${pad(d.getDate())}.${pad(d.getMonth() + 1)}.`;
}

/** "07.12.2026" */
export function formatDate(t: number): string {
  const d = new Date(t);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}

/** Kalenderwoche nach ISO 8601. */
export function isoWeek(t: number): number {
  const d = new Date(startOfDay(t));
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7)); // Donnerstag dieser Woche
  const firstThursday = new Date(d.getFullYear(), 0, 4);
  return 1 + Math.round((d.getTime() - firstThursday.getTime()) / (7 * DAY) - 3 / 7 + ((firstThursday.getDay() + 6) % 7) / 7);
}

// ---------------------------------------------------------------------------
// Eingaben aus dem Bearbeiten-Formular
// ---------------------------------------------------------------------------

/** "7:30", "07:30", "730" oder "7" → Minuten seit Mitternacht, sonst null. */
export function parseTime(input: string): number | null {
  const s = input.trim().replace(/[.,]/, ':');
  let h: number;
  let m: number;
  const withColon = /^(\d{1,2}):(\d{2})$/.exec(s);
  const digits = /^(\d{1,4})$/.exec(s);
  if (withColon) {
    h = Number(withColon[1]);
    m = Number(withColon[2]);
  } else if (digits) {
    const v = digits[1];
    if (v.length <= 2) {
      h = Number(v);
      m = 0;
    } else {
      h = Number(v.slice(0, v.length - 2));
      m = Number(v.slice(-2));
    }
  } else {
    return null;
  }
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

export type EntryForm = {
  day: number; // startOfDay
  startText: string;
  endText: string;
  pauseText: string; // Minuten
  note: string;
};

export type FormResult = { ok: true; entry: Entry } | { ok: false; error: string };

/**
 * Baut aus dem Formular einen fertigen Eintrag.
 * Liegt das Ende vor dem Beginn, gilt es als nächster Tag (Nachtschicht).
 * Pausen werden als ein Block gespeichert, wenn sich die Pausenminuten geändert haben.
 */
export function entryFromForm(form: EntryForm, original: Entry | undefined, id: string): FormResult {
  const startMin = parseTime(form.startText);
  if (startMin === null) return { ok: false, error: 'Bitte eine gültige Startzeit eingeben, z. B. 7:30.' };
  const endMin = parseTime(form.endText);
  if (endMin === null) return { ok: false, error: 'Bitte eine gültige Endzeit eingeben, z. B. 16:00.' };
  const pauseMin = form.pauseText.trim() === '' ? 0 : Number(form.pauseText.trim());
  if (!Number.isInteger(pauseMin) || pauseMin < 0) {
    return { ok: false, error: 'Pause bitte in ganzen Minuten eingeben, z. B. 30.' };
  }

  const start = form.day + startMin * MINUTE;
  let end = form.day + endMin * MINUTE;
  if (end <= start) end += DAY;
  if (end - start > DAY) return { ok: false, error: 'Ein Eintrag darf höchstens 24 Stunden lang sein.' };
  if (pauseMin * MINUTE >= end - start) return { ok: false, error: 'Die Pause ist länger als die Arbeitszeit.' };

  const unchanged =
    original && original.end !== null && original.start === start && original.end === end &&
    Math.round(pauseMs(original, end) / MINUTE) === pauseMin;

  let pauses: Pause[];
  if (unchanged) {
    pauses = original.pauses;
  } else if (pauseMin === 0) {
    pauses = [];
  } else {
    // Pause mittig in die Arbeitszeit legen. Für die Summe zählt nur die Länge.
    const pStart = start + Math.floor((end - start - pauseMin * MINUTE) / 2 / MINUTE) * MINUTE;
    pauses = [{ start: pStart, end: pStart + pauseMin * MINUTE }];
  }

  return { ok: true, entry: { id, start, end, pauses, note: form.note.trim() } };
}

export function formFromEntry(entry: Entry): EntryForm {
  const end = entry.end ?? Date.now();
  return {
    day: startOfDay(entry.start),
    startText: formatTime(entry.start),
    endText: formatTime(end),
    pauseText: String(Math.round(pauseMs(entry, end) / MINUTE)),
    note: entry.note,
  };
}
