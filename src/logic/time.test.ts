/// <reference types="jest" />
import {
  HOUR,
  MINUTE,
  endPause,
  entryFromForm,
  formatClock,
  formatDuration,
  getStatus,
  isoWeek,
  parseTime,
  startOfWeek,
  startPause,
  startWork,
  stopWork,
  totalOfDay,
  weekSummary,
  workedMs,
} from './time';
import type { Entry } from '../types';

const at = (y: number, mo: number, d: number, h = 0, mi = 0) => new Date(y, mo - 1, d, h, mi).getTime();

describe('Stempeln', () => {
  it('Start, Pause, Feierabend ergibt die richtige Arbeitszeit', () => {
    let entries: Entry[] = [];
    entries = startWork(entries, at(2026, 12, 7, 7, 0));
    expect(getStatus(entries)).toBe('working');

    entries = startPause(entries, at(2026, 12, 7, 12, 0));
    expect(getStatus(entries)).toBe('paused');

    entries = endPause(entries, at(2026, 12, 7, 12, 30));
    expect(getStatus(entries)).toBe('working');

    entries = stopWork(entries, at(2026, 12, 7, 16, 0));
    expect(getStatus(entries)).toBe('idle');
    expect(workedMs(entries[0], at(2026, 12, 7, 23))).toBe(8.5 * HOUR);
  });

  it('zweimal Start erzeugt keinen zweiten laufenden Eintrag', () => {
    const once = startWork([], at(2026, 12, 7, 7));
    expect(startWork(once, at(2026, 12, 7, 8))).toHaveLength(1);
  });

  it('Feierabend während der Pause beendet die Pause', () => {
    let entries = startWork([], at(2026, 12, 7, 7));
    entries = startPause(entries, at(2026, 12, 7, 12));
    entries = stopWork(entries, at(2026, 12, 7, 12, 20));
    expect(entries[0].pauses[0].end).toBe(at(2026, 12, 7, 12, 20));
    expect(workedMs(entries[0], at(2026, 12, 8))).toBe(5 * HOUR);
  });

  it('laufender Eintrag zählt bis jetzt, laufende Pause wird abgezogen', () => {
    let entries = startWork([], at(2026, 12, 7, 7));
    entries = startPause(entries, at(2026, 12, 7, 9));
    expect(workedMs(entries[0], at(2026, 12, 7, 9, 45))).toBe(2 * HOUR);
  });
});

describe('Tage und Wochen', () => {
  const entries: Entry[] = [
    { id: 'a', start: at(2026, 12, 7, 7), end: at(2026, 12, 7, 15), pauses: [], note: '' },
    { id: 'b', start: at(2026, 12, 9, 22), end: at(2026, 12, 10, 6), pauses: [], note: 'Nacht' },
  ];

  it('Woche beginnt am Montag', () => {
    expect(startOfWeek(at(2026, 12, 13, 18))).toBe(at(2026, 12, 7));
    expect(startOfWeek(at(2026, 12, 7, 0))).toBe(at(2026, 12, 7));
  });

  it('Nachtschicht zählt zum Starttag', () => {
    expect(totalOfDay(entries, at(2026, 12, 9), 0)).toBe(8 * HOUR);
    expect(totalOfDay(entries, at(2026, 12, 10), 0)).toBe(0);
  });

  it('Wochensumme', () => {
    const week = weekSummary(entries, at(2026, 12, 7), 0);
    expect(week).toHaveLength(7);
    expect(week.reduce((s, d) => s + d.total, 0)).toBe(16 * HOUR);
  });

  it('Kalenderwoche', () => {
    expect(isoWeek(at(2026, 12, 7))).toBe(50);
    expect(isoWeek(at(2027, 1, 1))).toBe(53);
  });
});

describe('Anzeige und Eingabe', () => {
  it('formatiert Dauern', () => {
    expect(formatDuration(7.5 * HOUR)).toBe('7:30');
    expect(formatDuration(5 * MINUTE)).toBe('0:05');
    expect(formatClock(HOUR + 5 * MINUTE + 9000)).toBe('1:05:09');
  });

  it('versteht verschiedene Schreibweisen der Uhrzeit', () => {
    expect(parseTime('7:30')).toBe(450);
    expect(parseTime('07.30')).toBe(450);
    expect(parseTime('730')).toBe(450);
    expect(parseTime('16')).toBe(960);
    expect(parseTime('24:00')).toBeNull();
    expect(parseTime('abc')).toBeNull();
  });

  it('Nachtragen mit Pause', () => {
    const res = entryFromForm(
      { day: at(2026, 12, 7), startText: '7:00', endText: '16:00', pauseText: '45', note: ' Baustelle Müller ' },
      undefined,
      'x',
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.entry.note).toBe('Baustelle Müller');
    expect(workedMs(res.entry, 0)).toBe(8 * HOUR + 15 * MINUTE);
  });

  it('Ende vor Beginn gilt als Nachtschicht', () => {
    const res = entryFromForm(
      { day: at(2026, 12, 7), startText: '22:00', endText: '6:00', pauseText: '', note: '' },
      undefined,
      'x',
    );
    expect(res.ok && res.entry.end).toBe(at(2026, 12, 8, 6));
  });

  it('meldet ungültige Eingaben', () => {
    const base = { day: at(2026, 12, 7), startText: '7:00', endText: '8:00', pauseText: '0', note: '' };
    expect(entryFromForm({ ...base, startText: 'x' }, undefined, 'x').ok).toBe(false);
    expect(entryFromForm({ ...base, pauseText: '90' }, undefined, 'x').ok).toBe(false);
    expect(entryFromForm({ ...base, pauseText: '-5' }, undefined, 'x').ok).toBe(false);
  });

  it('behält echte Pausen, wenn nur die Notiz geändert wird', () => {
    const original: Entry = {
      id: 'o',
      start: at(2026, 12, 7, 7),
      end: at(2026, 12, 7, 16),
      pauses: [
        { start: at(2026, 12, 7, 9), end: at(2026, 12, 7, 9, 15) },
        { start: at(2026, 12, 7, 12), end: at(2026, 12, 7, 12, 30) },
      ],
      note: '',
    };
    const res = entryFromForm(
      { day: at(2026, 12, 7), startText: '07:00', endText: '16:00', pauseText: '45', note: 'neu' },
      original,
      'o',
    );
    expect(res.ok && res.entry.pauses).toEqual(original.pauses);
  });
});
