import { Pressable, StyleSheet } from 'react-native';

import { ThemedView } from '@/components/themed-view';
import { Typography } from '@/components/typography';
import { PressedOpacity, Radius, Spacing } from '@/constants/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
}: ButtonProps) {
  const primary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => (pressed || disabled) && styles.dimmed}
    >
      <ThemedView
        type={primary ? 'accent' : 'backgroundElement'}
        style={styles.button}
      >
        <Typography themeColor={primary ? 'onAccent' : 'text'}>
          {label}
        </Typography>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.full,
  },
  dimmed: {
    opacity: PressedOpacity,
  },
});
