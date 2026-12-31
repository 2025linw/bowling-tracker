import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import type { DateTimeFieldProps } from '@/components/date-time-field';
import { Typography } from '@/components/typography';
import { Spacing } from '@/constants/theme';

/** Android has no combined picker, so the date and time open separately. */
export function DateTimeField({
  label,
  value,
  maximumDate,
  onChange,
}: DateTimeFieldProps) {
  const [picking, setPicking] = useState<'date' | 'time' | null>(null);

  function select(selected: Date) {
    const next = new Date(value);
    if (picking === 'time') {
      next.setHours(selected.getHours(), selected.getMinutes());
    } else {
      next.setFullYear(
        selected.getFullYear(),
        selected.getMonth(),
        selected.getDate(),
      );
    }
    setPicking(null);
    onChange(next);
  }

  return (
    <View style={styles.field}>
      <Typography type="small">{label}</Typography>
      <View style={styles.buttons}>
        <Button
          variant="secondary"
          label={value.toLocaleDateString(undefined, { dateStyle: 'medium' })}
          onPress={() => setPicking('date')}
        />
        <Button
          variant="secondary"
          label={value.toLocaleTimeString(undefined, { timeStyle: 'short' })}
          onPress={() => setPicking('time')}
        />
      </View>
      {picking && (
        <DateTimePicker
          mode={picking}
          value={value}
          maximumDate={maximumDate}
          onValueChange={(_event, date) => select(date)}
          onDismiss={() => setPicking(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.xs,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
});
