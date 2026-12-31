import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { StyleSheet, View } from 'react-native';

import { Typography } from '@/components/typography';
import { Spacing } from '@/constants/theme';

export type DateTimeFieldProps = {
  label: string;
  value: Date;
  maximumDate: Date;
  onChange: (value: Date) => void;
};

/** iOS version. See also date-time-field.android.tsx and .web.tsx. */
export function DateTimeField({
  label,
  value,
  maximumDate,
  onChange,
}: DateTimeFieldProps) {
  return (
    <View style={styles.field}>
      <Typography type="small">{label}</Typography>
      <DateTimePicker
        mode="datetime"
        display="compact"
        value={value}
        maximumDate={maximumDate}
        onValueChange={(_event, date) => onChange(date)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    alignItems: 'flex-start',
    gap: Spacing.xs,
  },
});
