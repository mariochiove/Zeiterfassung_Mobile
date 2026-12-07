import { Pressable, StyleSheet, Text } from 'react-native';
import { radius } from '../theme';

type Props = {
  label: string;
  onPress: () => void;
  color: string;
  textColor?: string;
  small?: boolean;
};

/** Großer Knopf, gut zu treffen, auch mit Arbeitshandschuhen. */
export function BigButton({ label, onPress, color, textColor = '#FFFFFF', small }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        small && styles.small,
        { backgroundColor: color, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <Text style={[styles.label, small && styles.smallLabel, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 72,
    borderRadius: radius,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  small: { minHeight: 56 },
  label: { fontSize: 22, fontWeight: '700' },
  smallLabel: { fontSize: 18 },
});
