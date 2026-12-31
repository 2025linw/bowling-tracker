import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { DateTimeField } from '@/components/date-time-field';
import { Typography } from '@/components/typography';
import { FontFamily, Radius, ScreenPadding, Spacing } from '@/constants/theme';
import { createGame } from '@/db/games';
import { createSession } from '@/db/sessions';
import { useTheme } from '@/hooks/use-theme';

function endOfToday() {
  const date = new Date();
  date.setHours(23, 59, 59, 999);
  return date;
}

export default function NewSessionScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [establishment, setEstablishment] = useState('');
  const [playedAt, setPlayedAt] = useState(() => new Date());
  const [maximumDate] = useState(endOfToday);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  // The pickers prevent this, but on web a later date can still be typed.
  const tooLate = playedAt > maximumDate;

  async function start() {
    setSaving(true);
    setFailed(false);
    try {
      let gameId = '';
      await db.withTransactionAsync(async () => {
        const sessionId = await createSession(db, {
          playedAt: playedAt.toISOString(),
          title: title.trim() || null,
          establishment: establishment.trim() || null,
        });
        gameId = await createGame(db, sessionId);
      });
      // Replace, so that going back doesn't return to this form.
      router.replace({ pathname: '/game/[id]', params: { id: gameId } });
    } catch (error) {
      console.error(error);
      setFailed(true);
      setSaving(false);
    }
  }

  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    >
      <DateTimeField
        label="Date and time"
        value={playedAt}
        maximumDate={maximumDate}
        onChange={setPlayedAt}
      />
      <TextField
        label="Title (optional)"
        value={title}
        onChangeText={setTitle}
        placeholder="League night"
      />
      <TextField
        label="Bowling alley (optional)"
        value={establishment}
        onChangeText={setEstablishment}
      />

      {tooLate && <Typography>The date can&apos;t be after today.</Typography>}
      {failed && (
        <Typography>Couldn&apos;t save the session. Try again.</Typography>
      )}
      <Button
        label="Start bowling"
        onPress={start}
        disabled={saving || tooLate}
      />
    </ScrollView>
  );
}

type TextFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

function TextField({ label, ...inputProps }: TextFieldProps) {
  const theme = useTheme();

  return (
    <View style={styles.field}>
      <Typography type="small">{label}</Typography>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={theme.textSecondary}
        style={[
          styles.input,
          { color: theme.text, backgroundColor: theme.backgroundElement },
        ]}
        {...inputProps}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: ScreenPadding,
    gap: Spacing.xl,
  },
  field: {
    gap: Spacing.xs,
  },
  input: {
    fontFamily: FontFamily,
    fontSize: 16,
    padding: Spacing.md,
    borderRadius: Radius.sm,
  },
});
