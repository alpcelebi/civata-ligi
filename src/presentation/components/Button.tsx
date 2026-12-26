import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../theme';

interface Props {
  label: string;
  onPress: () => void;
  tone?: 'main' | 'side' | 'gold';
  disabled?: boolean;
}

export function Button({ label, onPress, tone = 'main', disabled }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.box, styles[tone], (pressed || disabled) && styles.dim]}>
      <Text style={[styles.text, tone === 'gold' && styles.dark]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: 56, paddingHorizontal: 24, justifyContent: 'center', alignItems: 'center', borderRadius: 6 },
  main: { backgroundColor: colors.red },
  side: { backgroundColor: colors.panel },
  gold: { backgroundColor: colors.gold },
  dim: { opacity: 0.6 },
  text: { color: colors.ink, fontSize: 20, fontWeight: '900' },
  dark: { color: colors.dark },
});
