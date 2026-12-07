import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Entry } from './types';

// Alle Daten bleiben auf dem Handy. Kein Konto, kein Server, funktioniert offline.
const KEY = 'zeiterfassung.entries.v1';

export async function loadEntries(): Promise<Entry[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveEntries(entries: Entry[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(entries));
}
