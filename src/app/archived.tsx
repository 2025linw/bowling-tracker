import { FlatList, StyleSheet } from 'react-native';

import { SessionRow } from '@/components/session-row';
import { Typography } from '@/components/typography';
import { ScreenPadding, Spacing } from '@/constants/theme';
import { listArchivedSessions } from '@/db/sessions';
import { useFocusedQuery } from '@/hooks/use-focused-query';

export default function ArchivedScreen() {
  const { data: sessions } = useFocusedQuery(listArchivedSessions);

  return (
    <FlatList
      data={sessions}
      keyExtractor={(session) => session.id}
      renderItem={({ item }) => <SessionRow session={item} />}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.list}
      ListEmptyComponent={
        sessions && (
          <Typography themeColor="textSecondary">
            No archived sessions.
          </Typography>
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.sm,
    padding: ScreenPadding,
  },
});
