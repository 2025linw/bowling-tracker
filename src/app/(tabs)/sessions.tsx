import { Link } from 'expo-router';
import type { SQLiteDatabase } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { SessionRow } from '@/components/session-row';
import { TabScreen } from '@/components/tab-screen';
import { ThemedView } from '@/components/themed-view';
import { Typography } from '@/components/typography';
import { BottomTabInset, Radius, Spacing } from '@/constants/theme';
import { listSessions, type SessionSort } from '@/db/sessions';
import { useFocusedQuery } from '@/hooks/use-focused-query';

const SORTS: { value: SessionSort; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'title', label: 'Title' },
  { value: 'mostGames', label: 'Most games' },
];

export default function SessionsScreen() {
  const [sort, setSort] = useState<SessionSort>('newest');
  const { data: sessions } = useFocusedQuery(
    useCallback((db: SQLiteDatabase) => listSessions(db, sort), [sort]),
  );

  return (
    <TabScreen title="Sessions">
      <View style={styles.sorts}>
        {SORTS.map(({ value, label }) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: value === sort }}
            onPress={() => setSort(value)}
          >
            <ThemedView
              type={value === sort ? 'backgroundSelected' : 'backgroundElement'}
              style={styles.sort}
            >
              <Typography type="small">{label}</Typography>
            </ThemedView>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={sessions}
        keyExtractor={(session) => session.id}
        renderItem={({ item }) => <SessionRow session={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          sessions && (
            <Typography themeColor="textSecondary">No sessions yet.</Typography>
          )
        }
        ListFooterComponent={
          <Link href="/archived">
            <Typography type="link" themeColor="accent">
              Archived sessions
            </Typography>
          </Link>
        }
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  sorts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  sort: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.full,
  },
  list: {
    gap: Spacing.sm,
    paddingBottom: BottomTabInset + Spacing.xxl,
  },
});
