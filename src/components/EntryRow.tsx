import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDuration, formatTime, pauseMs, workedMs } from '../logic/time';
import { colors, radius } from '../theme';
import type { Entry } from '../types';

type Props = { entry: Entry; now: number; onPress: () => void };

export function EntryRow({ entry, now, onPress }: Props) {
  const running = entry.end === null;
  const pause = pauseMs(entry, now);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.times}>
          {formatTime(entry.start)} – {running ? 'läuft' : formatTime(entry.end!)}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {pause > 0 ? `Pause ${formatDuration(pause)} h` : 'Keine Pause'}
          {entry.note ? ` · ${entry.note}` : ''}
        </Text>
      </View>
      <Text style={[styles.total, running && { color: colors.work }]}>{formatDuration(workedMs(entry, now))} h</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  times: { fontSize: 18, fontWeight: '600', color: colors.text },
  sub: { fontSize: 14, color: colors.muted, marginTop: 2 },
  total: { fontSize: 18, fontWeight: '700', color: colors.text, marginLeft: 12 },
});
