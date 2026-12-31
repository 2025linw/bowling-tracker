import { randomUUID } from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

export type SessionDetails = {
  /** ISO 8601 UTC, e.g. from `date.toISOString()`, so that it sorts by date. */
  playedAt: string;
  title: string | null;
  notes: string | null;
  establishment: string | null;
  city: string | null;
  state: string | null;
};

export type Session = SessionDetails & {
  id: string;
  /** ISO 8601 UTC. `null` means not archived. */
  archivedAt: string | null;
};

export type SessionSummary = Session & { gameCount: number };

const SESSION_COLUMNS = /* sql */ `
  id, played_at AS playedAt, archived_at AS archivedAt,
  title, notes, establishment, city, state
`;

const SUMMARY_COLUMNS = /* sql */ `
  ${SESSION_COLUMNS},
  (SELECT COUNT(*) FROM games WHERE session_id = sessions.id) AS gameCount
`;

const SESSION_SORTS = {
  newest: 'played_at DESC, id',
  oldest: 'played_at ASC, id',
  title: 'title IS NULL, title COLLATE NOCASE, played_at DESC, id',
  mostGames: 'gameCount DESC, played_at DESC, id',
};

export type SessionSort = keyof typeof SESSION_SORTS;

export async function createSession(
  db: SQLiteDatabase,
  details: Pick<SessionDetails, 'playedAt'> & Partial<SessionDetails>,
): Promise<string> {
  const id = randomUUID();
  await db.runAsync(
    `INSERT INTO sessions
       (id, played_at, title, notes, establishment, city, state)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    id,
    details.playedAt,
    details.title ?? null,
    details.notes ?? null,
    details.establishment ?? null,
    details.city ?? null,
    details.state ?? null,
  );
  return id;
}

/** Sessions that aren't archived. */
export function listSessions(
  db: SQLiteDatabase,
  sort: SessionSort = 'newest',
): Promise<SessionSummary[]> {
  return db.getAllAsync<SessionSummary>(
    `SELECT ${SUMMARY_COLUMNS} FROM sessions
     WHERE archived_at IS NULL
     ORDER BY ${SESSION_SORTS[sort]}`,
  );
}

/** Archived sessions, most recently archived first. */
export function listArchivedSessions(
  db: SQLiteDatabase,
): Promise<SessionSummary[]> {
  return db.getAllAsync<SessionSummary>(
    `SELECT ${SUMMARY_COLUMNS} FROM sessions
     WHERE archived_at IS NOT NULL
     ORDER BY archived_at DESC, id`,
  );
}

/** Finds the session whether or not it is archived. */
export function getSession(
  db: SQLiteDatabase,
  id: string,
): Promise<Session | null> {
  return db.getFirstAsync<Session>(
    `SELECT ${SESSION_COLUMNS} FROM sessions WHERE id = ?`,
    id,
  );
}

/** Replaces all of the session's details. Doesn't archive or restore it. */
export async function updateSession(
  db: SQLiteDatabase,
  {
    id,
    playedAt,
    title,
    notes,
    establishment,
    city,
    state,
  }: SessionDetails & { id: string },
): Promise<void> {
  const { changes } = await db.runAsync(
    `UPDATE sessions
     SET played_at = ?, title = ?, notes = ?,
       establishment = ?, city = ?, state = ?
     WHERE id = ?`,
    playedAt,
    title,
    notes,
    establishment,
    city,
    state,
    id,
  );
  if (changes === 0) {
    throw new Error(`Session ${id} not found`);
  }
}

/** Hides the session from `listSessions`. Undo with `restoreSession`. */
export async function archiveSession(
  db: SQLiteDatabase,
  id: string,
): Promise<void> {
  await db.runAsync(
    'UPDATE sessions SET archived_at = ? WHERE id = ? AND archived_at IS NULL',
    new Date().toISOString(),
    id,
  );
}

export async function restoreSession(
  db: SQLiteDatabase,
  id: string,
): Promise<void> {
  await db.runAsync('UPDATE sessions SET archived_at = NULL WHERE id = ?', id);
}

/**
 * Deletes an archived session with its games and frames. Can't be undone.
 * Throws if the session isn't archived.
 */
export async function permanentlyDeleteSession(
  db: SQLiteDatabase,
  id: string,
): Promise<void> {
  const { changes } = await db.runAsync(
    'DELETE FROM sessions WHERE id = ? AND archived_at IS NOT NULL',
    id,
  );
  if (changes === 0) {
    throw new Error(`Session ${id} not found or not archived`);
  }
}
