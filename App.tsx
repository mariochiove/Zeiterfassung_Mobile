import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { EntryEditor } from './src/components/EntryEditor';
import { deleteEntry, getStatus, startOfDay, upsertEntry } from './src/logic/time';
import { OverviewScreen } from './src/screens/OverviewScreen';
import { TodayScreen } from './src/screens/TodayScreen';
import { colors } from './src/theme';
import { useEntries, useNow } from './src/useEntries';
import type { Entry } from './src/types';

type Tab = 'today' | 'overview';

// Netlify blendet bei Gratis-Projekten unten rechts ein „Powered by Netlify“-Badge ein.
// Damit es den Tab „Übersicht“ nicht verdeckt, bekommt die Menüleiste dort darunter etwas Platz.
// Gilt nur für die Web-Version auf netlify.app, nicht für die native App oder lokal.
const NETLIFY_BADGE_SPACE =
  Platform.OS === 'web' && typeof window !== 'undefined' && window.location.hostname.endsWith('netlify.app')
    ? 56
    : 0;
type Editing = { entry?: Entry; day: number } | null;

export default function App() {
  const { entries, loaded, update } = useEntries();
  const now = useNow(getStatus(entries) !== 'idle');
  const [tab, setTab] = useState<Tab>('today');
  const [editing, setEditing] = useState<Editing>(null);

  const openEdit = (entry: Entry) => setEditing({ entry, day: startOfDay(entry.start) });
  const openAdd = (day: number) => setEditing({ day });

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
        <View style={{ flex: 1 }}>
          {!loaded ? (
            <ActivityIndicator style={{ marginTop: 80 }} color={colors.work} />
          ) : tab === 'today' ? (
            <TodayScreen entries={entries} now={now} update={update} onEdit={openEdit} onAdd={openAdd} />
          ) : (
            <OverviewScreen entries={entries} now={now} onEdit={openEdit} onAdd={openAdd} />
          )}
        </View>
      </SafeAreaView>

      <SafeAreaView edges={['bottom']} style={[styles.tabBar, { paddingBottom: NETLIFY_BADGE_SPACE }]}>
        <TabButton label="Heute" active={tab === 'today'} onPress={() => setTab('today')} />
        <TabButton label="Übersicht" active={tab === 'overview'} onPress={() => setTab('overview')} />
      </SafeAreaView>

      <EntryEditor
        visible={editing !== null}
        entry={editing?.entry}
        defaultDay={editing?.day ?? startOfDay(now)}
        onClose={() => setEditing(null)}
        onSave={(entry) => {
          update((e) => upsertEntry(e, entry));
          setEditing(null);
        }}
        onDelete={(id) => {
          update((e) => deleteEntry(e, id));
          setEditing(null);
        }}
      />
    </SafeAreaProvider>
  );
}

function TabButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable style={styles.tab} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: active }}>
      <View style={[styles.tabIndicator, active && { backgroundColor: colors.work }]} />
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tab: { flex: 1, alignItems: 'center', paddingBottom: 14 },
  tabIndicator: { height: 3, width: 48, borderRadius: 2, marginBottom: 10, backgroundColor: 'transparent' },
  tabLabel: { fontSize: 16, fontWeight: '600', color: colors.muted },
  tabLabelActive: { color: colors.text },
});
