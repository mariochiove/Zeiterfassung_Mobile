import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  EntryForm,
  MINUTE,
  addDays,
  entryFromForm,
  formFromEntry,
  formatDate,
  formatDayLong,
  newId,
  parseTime,
  startOfDay,
} from '../logic/time';
import { colors, radius } from '../theme';
import type { Entry } from '../types';
import { BigButton } from './BigButton';

type Props = {
  visible: boolean;
  /** Bestehender Eintrag zum Bearbeiten, oder undefined zum Nachtragen. */
  entry?: Entry;
  /** Tag, der beim Nachtragen vorausgewählt ist. */
  defaultDay: number;
  onSave: (entry: Entry) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
};

function emptyForm(day: number): EntryForm {
  return { day, startText: '07:00', endText: '16:00', pauseText: '30', note: '' };
}

export function EntryEditor({ visible, entry, defaultDay, onSave, onDelete, onClose }: Props) {
  const [form, setForm] = useState<EntryForm>(emptyForm(defaultDay));
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const running = entry?.end === null;

  useEffect(() => {
    if (!visible) return;
    setForm(entry ? formFromEntry(entry) : emptyForm(defaultDay));
    setError(null);
    setConfirmDelete(false);
  }, [visible, entry, defaultDay]);

  const set = (patch: Partial<EntryForm>) => setForm((f) => ({ ...f, ...patch }));
  const today = startOfDay(Date.now());

  function save() {
    if (running && entry) {
      // Laufender Eintrag: nur Beginn und Notiz sind änderbar.
      const startMin = parseTime(form.startText);
      if (startMin === null) return setError('Bitte eine gültige Startzeit eingeben, z. B. 7:30.');
      const start = form.day + startMin * MINUTE;
      if (start > Date.now()) return setError('Der Beginn liegt in der Zukunft.');
      onSave({ ...entry, start, note: form.note.trim() });
      return;
    }
    const result = entryFromForm(form, entry, entry?.id ?? newId());
    if (!result.ok) return setError(result.error);
    onSave(result.entry);
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.screen}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.header}>
            <Pressable onPress={onClose} hitSlop={16}>
              <Text style={styles.cancel}>Abbrechen</Text>
            </Pressable>
            <Text style={styles.title}>{entry ? 'Eintrag bearbeiten' : 'Zeit nachtragen'}</Text>
            <View style={{ width: 100 }} />
          </View>

          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>Tag</Text>
            <View style={styles.dayRow}>
              <Pressable style={styles.arrow} onPress={() => set({ day: addDays(form.day, -1) })} hitSlop={8}>
                <Text style={styles.arrowText}>‹</Text>
              </Pressable>
              <View style={{ flex: 1, alignItems: 'center' }}>
                <Text style={styles.dayText}>{formatDayLong(form.day)}</Text>
                <Text style={styles.dayHint}>{form.day === today ? 'Heute' : formatDate(form.day)}</Text>
              </View>
              <Pressable
                style={[styles.arrow, form.day >= today && { opacity: 0.3 }]}
                disabled={form.day >= today}
                onPress={() => set({ day: addDays(form.day, 1) })}
                hitSlop={8}
              >
                <Text style={styles.arrowText}>›</Text>
              </Pressable>
            </View>

            <View style={styles.twoCols}>
              <Field label="Beginn" value={form.startText} onChange={(t) => set({ startText: t })} placeholder="7:00" />
              {!running && (
                <Field label="Ende" value={form.endText} onChange={(t) => set({ endText: t })} placeholder="16:00" />
              )}
            </View>
            {running ? (
              <Text style={styles.hint}>Dieser Eintrag läuft noch. Das Ende wird beim Feierabend gesetzt.</Text>
            ) : (
              <>
                <Field
                  label="Pause in Minuten"
                  value={form.pauseText}
                  onChange={(t) => set({ pauseText: t.replace(/[^0-9]/g, '') })}
                  placeholder="30"
                  keyboard="number-pad"
                />
                <Text style={styles.hint}>Endet die Arbeit nach Mitternacht, einfach die Uhrzeit eintragen (z. B. 6:00).</Text>
              </>
            )}

            <Text style={styles.label}>Notiz (optional)</Text>
            <TextInput
              style={styles.input}
              value={form.note}
              onChangeText={(t) => set({ note: t })}
              placeholder="z. B. Baustelle, Kunde, Tour"
              placeholderTextColor={colors.muted}
            />

            {error && <Text style={styles.error}>{error}</Text>}

            <View style={{ marginTop: 24 }}>
              <BigButton label="Speichern" color={colors.work} onPress={save} />
            </View>

            {entry && (
              <Pressable
                style={styles.deleteButton}
                onPress={() => (confirmDelete ? onDelete(entry.id) : setConfirmDelete(true))}
              >
                <Text style={styles.deleteText}>{confirmDelete ? 'Wirklich löschen? Nochmals tippen' : 'Eintrag löschen'}</Text>
              </Pressable>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (t: string) => void;
  placeholder: string;
  keyboard?: 'numbers-and-punctuation' | 'number-pad';
};

function Field({ label, value, onChange, placeholder, keyboard = 'numbers-and-punctuation' }: FieldProps) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, styles.bigInput]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType={keyboard}
        selectTextOnFocus
        maxLength={5}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.card,
  },
  cancel: { fontSize: 17, color: colors.muted, width: 100 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  content: { padding: 20, paddingBottom: 48 },
  label: { fontSize: 15, fontWeight: '600', color: colors.muted, marginTop: 16, marginBottom: 6 },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 8,
  },
  arrow: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  arrowText: { fontSize: 34, color: colors.text, lineHeight: 38 },
  dayText: { fontSize: 18, fontWeight: '700', color: colors.text },
  dayHint: { fontSize: 14, color: colors.muted },
  twoCols: { flexDirection: 'row', gap: 12 },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 18,
    color: colors.text,
  },
  bigInput: { fontSize: 26, fontWeight: '700', textAlign: 'center' },
  hint: { fontSize: 14, color: colors.muted, marginTop: 8 },
  error: { fontSize: 16, color: colors.danger, marginTop: 16, fontWeight: '600' },
  deleteButton: { alignItems: 'center', padding: 20, marginTop: 8 },
  deleteText: { fontSize: 17, color: colors.danger, fontWeight: '600' },
});
