import { Stack, useLocalSearchParams } from 'expo-router';
import type { SQLiteDatabase } from 'expo-sqlite';
import { useCallback } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { Typography } from '@/components/typography';
import { ScreenPadding, Spacing } from '@/constants/theme';
import { getGame } from '@/db/games';
import { useFocusedQuery } from '@/hooks/use-focused-query';

export default function GameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: game } = useFocusedQuery(
    useCallback((db: SQLiteDatabase) => getGame(db, id), [id]),
  );

  if (game === undefined) {
    return null;
  }
  if (game === null) {
    return <Typography style={styles.content}>Game not found.</Typography>;
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
    >
      <Stack.Screen options={{ title: `Game ${game.gameNo}` }} />
      {/* TODO: score entry. */}
      <Typography themeColor="textSecondary">
        Score entry will appear here.
      </Typography>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: ScreenPadding,
    gap: Spacing.md,
  },
});
