import type { SQLiteDatabase } from 'expo-sqlite';

import init_001 from './migrations/001_init';

const migrations: string[] = [init_001];

function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (h * 31 + text.charCodeAt(i)) | 0;
  }
  return (h >>> 0).toString(36);
}

export const DATABASE_NAME = __DEV__
  ? `bowling-dev-${hash(migrations.join('\n'))}.db`
  : 'bowling.db';

export async function migrate(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL');

  const row = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version',
  );
  const current = row?.user_version ?? 0;

  if (current > migrations.length) {
    throw new Error(`Database v${current} is newer than this app supports`);
  }

  for (let i = current; i < migrations.length; i++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(migrations[i]);
      await db.execAsync(`PRAGMA user_version = ${i + 1}`);
    });
  }

  await db.execAsync('PRAGMA foreign_keys = ON');
}
