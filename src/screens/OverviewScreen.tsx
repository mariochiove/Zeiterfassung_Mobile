import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EntryRow } from '../components/EntryRow';
import {
  HOUR,
  addDays,
  entriesOfDay,
  formatDate,
  formatDayLong,
  formatDuration,
  isoWeek,
  startOfDay,
  startOfWeek,
  weekSummary,
  weekdayShort,
} from '../logic/time';
import { colors, radius } from '../theme';
import type { Entry } from '../types';

type Props = {
  entries: Entry[];
  now: number;
  onEdit: (entry: Entry) => void;
  onAdd: (day: number) => void;
};

export function OverviewScreen({ entries, now, onEdit, onAdd }: Props) {
  const thisWeek = startOfWeek(now);
  const today = startOfDay(now);
  const [weekStart, setWeekStart] = useState(thisWeek);
  const [selectedDay, setSelectedDay] = useState(today);

  const days = weekSummary(entries, weekStart, now);
  const weekTotal = days.reduce((s, d) => s + d.total, 0);
  // Balken relativ zum längsten Tag, mindestens aber 8 Stunden.
  const scale = Math.max(8 * HOUR, ...days.map((d) => d.total));
  const daysWorked = days.filter((d) => d.total > 0).length;

  function goWeek(delta: number) {
    const next = addDays(weekStart, delta * 7);
    setWeekStart(next);
    setSelectedDay(next === thisWeek ? today : next);
  }

  const selectedEntries = entriesOfDay(entries, selectedDay);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.weekNav}>
        <Pressable style={styles.arrow} onPress={() => goWeek(-1)} hitSlop={8}>
          <Text style={styles.arrowText}>‹</Text>
        </Pressable>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.weekTitle}>{weekStart === thisWeek ? 'Diese Woche' : `KW ${isoWeek(weekStart)}`}</Text>
          <Text style={styles.weekRange}>
            {formatDate(weekStart)} – {formatDate(addDays(weekStart, 6))}
          </Text>
        </View>
        <Pressable
          style={[styles.arrow, weekStart >= thisWeek && { opacity: 0.3 }]}
          disabled={weekStart >= thisWeek}
          onPress={() => goWeek(1)}
          hitSlop={8}
        >
          <Text style={styles.arrowText}>›</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.total}>{formatDuration(weekTotal)} h</Text>
        <Text style={styles.caption}>
          {daysWorked === 0 ? 'Noch keine Arbeitszeit' : `an ${daysWorked} ${daysWorked === 1 ? 'Tag' : 'Tagen'} gearbeitet`}
        </Text>

        <View style={{ marginTop: 16 }}>
          {days.map(({ day, total }) => {
            const selected = day === selectedDay;
            const future = day > today;
            return (
              <Pressable
                key={day}
                style={[styles.dayRow, selected && styles.dayRowSelected]}
                onPress={() => setSelectedDay(day)}
                disabled={future}
              >
                <Text style={[styles.dayName, future && styles.future, day === today && { color: colors.work }]}>
                  {weekdayShort(day)}
                </Text>
                <View style={styles.barTrack}>
                  <View style={[styles.bar, { width: `${(total / scale) * 100}%` }]} />
                </View>
                <Text style={[styles.dayTotal, future && styles.future]}>{total > 0 ? formatDuration(total) : '–'}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>{formatDayLong(selectedDay)}</Text>
        <Pressable onPress={() => onAdd(selectedDay)} hitSlop={12}>
          <Text style={styles.link}>+ Nachtragen</Text>
        </Pressable>
      </View>
      {selectedEntries.length === 0 ? (
        <Text style={styles.empty}>Keine Einträge an diesem Tag.</Text>
      ) : (
        selectedEntries.map((e) => <EntryRow key={e.id} entry={e} now={now} onPress={() => onEdit(e)} />)
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  weekNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  arrow: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  arrowText: { fontSize: 34, color: colors.text, lineHeight: 38 },
  weekTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  weekRange: { fontSize: 14, color: colors.muted },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius + 4,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  total: { fontSize: 44, fontWeight: '800', color: colors.text, textAlign: 'center', fontVariant: ['tabular-nums'] },
  caption: { fontSize: 15, color: colors.muted, textAlign: 'center' },
  dayRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 8, borderRadius: 12 },
  dayRowSelected: { backgroundColor: colors.background },
  dayName: { width: 36, fontSize: 16, fontWeight: '700', color: colors.text },
  future: { color: colors.border },
  barTrack: { flex: 1, height: 14, backgroundColor: colors.background, borderRadius: 7, overflow: 'hidden' },
  bar: { height: 14, backgroundColor: colors.work, borderRadius: 7 },
  dayTotal: { width: 56, textAlign: 'right', fontSize: 16, fontWeight: '600', color: colors.text, fontVariant: ['tabular-nums'] },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, marginBottom: 12 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  link: { fontSize: 16, fontWeight: '600', color: colors.work },
  empty: { fontSize: 15, color: colors.muted },
});
