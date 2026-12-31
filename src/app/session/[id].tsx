import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { Button } from '@/components/button';
import { ListRow } from '@/components/list-row';
import { sessionDate, sessionTitle } from '@/components/session-row';
import { Typography } from '@/components/typography';
import { ScreenPadding, Spacing } from '@/constants/theme';
import { createGame, listGames } from '@/db/games';
import { archiveSession, getSession, restoreSession } from '@/db/sessions';
import { useFocusedQuery } from '@/hooks/use-focused-query';

export default function SessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const { data, reload } = useFocusedQuery(
    useCallback(
      async (db: SQLiteDatabase) => ({
        session: await getSession(db, id),
        games: await listGames(db, id),
      }),
      [id],
    ),
  );

  if (!data) {
    return null;
  }

  const { session, games } = data;
  if (!session) {
    return <Typography style={styles.content}>Session not found.</Typography>;
  }

  /** Disables the buttons meanwhile, so a double tap can't add two games. */
  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  }

  const addGame = () =>
    run(async () => {
      const gameId = await createGame(db, id);
      router.push({ pathname: '/game/[id]', params: { id: gameId } });
    });

  const archive = () =>
    run(async () => {
      await archiveSession(db, id);
      await reload();
    });

  const restore = () =>
    run(async () => {
      await restoreSession(db, id);
      await reload();
    });

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
    >
      <Stack.Screen options={{ title: sessionTitle(session) }} />
      <Typography themeColor="textSecondary">{sessionDate(session)}</Typography>

      {games.map((game) => (
        <ListRow
          key={game.id}
          href={{ pathname: '/game/[id]', params: { id: game.id } }}
          title={`Game ${game.gameNo}`}
          subtitle={`${game.frames.length} of 10 frames`}
        />
      ))}

      {session.archivedAt ? (
        <Button label="Restore session" onPress={restore} disabled={busy} />
      ) : (
        <>
          <Button label="Add game" onPress={addGame} disabled={busy} />
          <Button
            label="Archive session"
            variant="secondary"
            onPress={archive}
            disabled={busy}
          />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: ScreenPadding,
    gap: Spacing.md,
  },
});
