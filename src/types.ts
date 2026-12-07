/** Eine Pause innerhalb eines Arbeitseintrags. `end` ist null, solange die Pause läuft. */
export type Pause = {
  start: number;
  end: number | null;
};

/** Ein Arbeitseintrag (Einstempeln bis Ausstempeln). Zeiten als Millisekunden seit 1970. */
export type Entry = {
  id: string;
  start: number;
  /** null, solange gerade gearbeitet wird. */
  end: number | null;
  pauses: Pause[];
  note: string;
};

export type Status = 'idle' | 'working' | 'paused';
