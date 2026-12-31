import { useFocusEffect } from 'expo-router';
import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import { useCallback, useState } from 'react';

/**
 * Runs a query each time the screen gains focus, so that it shows changes made
 * on other screens. `data` is `undefined` until the first result.
 *
 * `query` must be stable: a module-level function or wrapped in `useCallback`.
 */
export function useFocusedQuery<T>(query: (db: SQLiteDatabase) => Promise<T>) {
  const db = useSQLiteContext();
  const [data, setData] = useState<T>();
  const [error, setError] = useState<unknown>();

  useFocusEffect(
    useCallback(() => {
      let active = true;
      query(db).then(
        (result) => {
          if (active) setData(result);
        },
        (reason) => {
          if (active) setError(reason);
        },
      );
      return () => {
        active = false;
      };
    }, [db, query]),
  );

  const reload = useCallback(async () => {
    setData(await query(db));
  }, [db, query]);

  // Show query failures in the nearest error boundary.
  if (error) throw error;

  return { data, reload };
}
