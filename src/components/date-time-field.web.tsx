import { StyleSheet, View } from 'react-native';

import type { DateTimeFieldProps } from '@/components/date-time-field';
import { Typography } from '@/components/typography';
import { FontFamily, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';

/** The @expo/ui picker renders nothing on web, so use the browser's own. */
export function DateTimeField({
  label,
  value,
  maximumDate,
  onChange,
}: DateTimeFieldProps) {
  const theme = useTheme();
  const colorScheme = useColorScheme();

  return (
    <View style={styles.field}>
      <Typography type="small">{label}</Typography>
      <input
        type="datetime-local"
        aria-label={label}
        value={toInputValue(value)}
        max={toInputValue(maximumDate)}
        onChange={(event) => {
          // Empty while the typed date is incomplete.
          if (event.target.value) {
            onChange(new Date(event.target.value));
          }
        }}
        style={{
          border: 'none',
          borderRadius: Radius.sm,
          padding: Spacing.md,
          fontFamily: FontFamily,
          fontSize: 16,
          color: theme.text,
          backgroundColor: theme.backgroundElement,
          colorScheme: colorScheme === 'dark' ? 'dark' : 'light',
        }}
      />
    </View>
  );
}

/** Local time as `YYYY-MM-DDTHH:mm`, which the input requires. */
function toInputValue(date: Date) {
  const pad = (n: number, length = 2) => String(n).padStart(length, '0');
  const day = [
    pad(date.getFullYear(), 4),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-');
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.xs,
  },
});
