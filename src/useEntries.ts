import { useCallback, useEffect, useState } from 'react';
import { loadEntries, saveEntries } from './storage';
import type { Entry } from './types';

/** Lädt die Einträge beim Start und speichert jede Änderung sofort. */
export function useEntries() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadEntries().then((e) => {
      setEntries(e);
      setLoaded(true);
    });
  }, []);

  const update = useCallback((change: (current: Entry[]) => Entry[]) => {
    setEntries((current) => {
      const next = change(current);
      saveEntries(next);
      return next;
    });
  }, []);

  return { entries, loaded, update };
}

/** Aktuelle Zeit, die sich jede Sekunde erneuert, solange `active` wahr ist. */
export function useNow(active: boolean): number {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    setNow(Date.now());
    if (!active) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active]);
  return now;
}
