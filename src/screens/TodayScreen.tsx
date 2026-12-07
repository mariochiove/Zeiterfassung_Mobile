import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BigButton } from '../components/BigButton';
import { EntryRow } from '../components/EntryRow';
import {
  activePause,
  endPause,
  entriesOfDay,
  formatClock,
  formatDayLong,
  formatDuration,
  formatTime,
  getStatus,
  runningEntry,
  startOfDay,
  startOfWeek,
  startPause,
  startWork,
  stopWork,
  totalOfDay,
  weekSummary,
  workedMs,
} from '../logic/time';
import { colors, radius } from '../theme';
import type { Entry } from '../types';

type Props = {
  entries: Entry[];
  now: number;
  update: (change: (current: Entry[]) => Entry[]) => void;
  onEdit: (entry: Entry) => void;
  onAdd: (day: number) => void;
};

export function TodayScreen({ entries, now, update, onEdit, onAdd }: Props) {
  const today = startOfDay(now);
  const status = getStatus(entries);
  const running = runningEntry(entries);
  const pause = activePause(running);
  const todayEntries = entriesOfDay(entries, today);
  // Läuft ein Eintrag seit gestern (Nachtschicht), zeigen wir ihn trotzdem hier.
  if (running && running.start < today) todayEntries.unshift(running);

  const overnight = running && running.start < today ? workedMs(running, now) : 0;
  const shownTotal = totalOfDay(entries, today, now) + overnight;
  const weekTotal = weekSummary(entries, startOfWeek(now), now).reduce((s, d) => s + d.total, 0);

  const statusText =
    status === 'idle'
      ? todayEntries.length > 0
        ? 'Feierabend. Gut gemacht!'
        : 'Bereit, wenn du es bist.'
      : status === 'paused'
        ? `Pause seit ${formatTime(pause!.start)}`
        : `Bei der Arbeit seit ${formatTime(running!.start)}`;

  const accent = status === 'working' ? colors.work : status === 'paused' ? colors.pause : colors.text;
  const soft = status === 'working' ? colors.workSoft : status === 'paused' ? colors.pauseSoft : colors.card;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.date}>{formatDayLong(now)}</Text>

      <View style={[styles.card, { backgroundColor: soft }]}>
        <Text style={[styles.status, { color: accent }]}>{statusText}</Text>
        <Text style={[styles.clock, { color: accent }]}>
          {status === 'idle' ? formatDuration(shownTotal) : formatClock(shownTotal)}
        </Text>
        <Text style={styles.caption}>Arbeitszeit heute</Text>
        <View style={styles.weekPill}>
          <Text style={styles.weekText}>Diese Woche: {formatDuration(weekTotal)} h</Text>
        </View>
      </View>

      <View style={styles.actions}>
        {status === 'idle' && (
          <BigButton label="Arbeit starten" color={colors.work} onPress={() => update((e) => startWork(e, Date.now()))} />
        )}
        {status === 'working' && (
          <>
            <BigButton label="Pause" color={colors.pause} onPress={() => update((e) => startPause(e, Date.now()))} />
            <BigButton label="Feierabend" color={colors.stop} onPress={() => update((e) => stopWork(e, Date.now()))} />
          </>
        )}
        {status === 'paused' && (
          <>
            <BigButton label="Weiter arbeiten" color={colors.work} onPress={() => update((e) => endPause(e, Date.now()))} />
            <BigButton label="Feierabend" color={colors.stop} onPress={() => update((e) => stopWork(e, Date.now()))} />
          </>
        )}
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Heute</Text>
        <Pressable onPress={() => onAdd(today)} hitSlop={12}>
          <Text style={styles.link}>+ Zeit nachtragen</Text>
        </Pressable>
      </View>
      {todayEntries.length === 0 ? (
        <Text style={styles.empty}>Noch keine Einträge. Tippe auf „Arbeit starten“, sobald es losgeht.</Text>
      ) : (
        todayEntries.map((e) => <EntryRow key={e.id} entry={e} now={now} onPress={() => onEdit(e)} />)
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  date: { fontSize: 16, color: colors.muted, fontWeight: '600', marginBottom: 12 },
  card: {
    borderRadius: radius + 4,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  status: { fontSize: 18, fontWeight: '600' },
  clock: { fontSize: 64, fontWeight: '800', marginTop: 8, fontVariant: ['tabular-nums'] },
  caption: { fontSize: 15, color: colors.muted },
  weekPill: {
    marginTop: 16,
    backgroundColor: colors.card,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  weekText: { fontSize: 15, fontWeight: '600', color: colors.text },
  actions: { gap: 12, marginTop: 20 },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  link: { fontSize: 16, fontWeight: '600', color: colors.work },
  empty: { fontSize: 15, color: colors.muted, lineHeight: 22 },
});
