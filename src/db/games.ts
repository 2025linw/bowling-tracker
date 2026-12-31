import { randomUUID } from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

export type Game = {
  id: string;
  sessionId: string;
  gameNo: number;
};

export type Frame = {
  frameNo: number;
  /** Pins felled by each roll. `null` means not rolled. */
  roll1: number;
  roll2: number | null;
  roll3: number | null;
  /** Which pins fell, as a mask (see utils/pins). `null` means unknown. */
  roll1Pins: number | null;
  roll2Pins: number | null;
  roll3Pins: number | null;
};

export type GameWithFrames = Game & { frames: Frame[] };

const GAME_COLUMNS = 'id, session_id AS sessionId, game_no AS gameNo';

const FRAME_COLUMNS = /* sql */ `
  frame_no AS frameNo, roll1, roll2, roll3,
  roll1_pins AS roll1Pins, roll2_pins AS roll2Pins, roll3_pins AS roll3Pins
`;

/** Adds a game to the end of the session. */
export async function createGame(
  db: SQLiteDatabase,
  sessionId: string,
): Promise<string> {
  const id = randomUUID();
  await db.runAsync(
    `INSERT INTO games (id, session_id, game_no)
     SELECT ?, ?, COALESCE(MAX(game_no), 0) + 1
     FROM games WHERE session_id = ?`,
    id,
    sessionId,
    sessionId,
  );
  return id;
}

export async function getGame(
  db: SQLiteDatabase,
  id: string,
): Promise<GameWithFrames | null> {
  const game = await db.getFirstAsync<Game>(
    `SELECT ${GAME_COLUMNS} FROM games WHERE id = ?`,
    id,
  );
  if (!game) {
    return null;
  }

  const frames = await db.getAllAsync<Frame>(
    `SELECT ${FRAME_COLUMNS} FROM frames WHERE game_id = ? ORDER BY frame_no`,
    id,
  );
  return { ...game, frames };
}

/** The session's games in order, with their frames. */
export async function listGames(
  db: SQLiteDatabase,
  sessionId: string,
): Promise<GameWithFrames[]> {
  const games = await db.getAllAsync<Game>(
    `SELECT ${GAME_COLUMNS} FROM games WHERE session_id = ? ORDER BY game_no`,
    sessionId,
  );
  const rows = await db.getAllAsync<Frame & { gameId: string }>(
    `SELECT game_id AS gameId, ${FRAME_COLUMNS} FROM frames
     WHERE game_id IN (SELECT id FROM games WHERE session_id = ?)
     ORDER BY frame_no`,
    sessionId,
  );

  const framesByGame = new Map<string, Frame[]>();
  for (const { gameId, ...frame } of rows) {
    const frames = framesByGame.get(gameId);
    if (frames) {
      frames.push(frame);
    } else {
      framesByGame.set(gameId, [frame]);
    }
  }
  return games.map((game) => ({
    ...game,
    frames: framesByGame.get(game.id) ?? [],
  }));
}

/** Also deletes the game's frames. Other games keep their numbers. */
export async function deleteGame(
  db: SQLiteDatabase,
  id: string,
): Promise<void> {
  await db.runAsync('DELETE FROM games WHERE id = ?', id);
}

/** Creates the frame, or replaces it if it already exists. */
export async function saveFrame(
  db: SQLiteDatabase,
  gameId: string,
  frame: Frame,
): Promise<void> {
  await db.runAsync(
    `INSERT INTO frames
       (game_id, frame_no, roll1, roll2, roll3,
        roll1_pins, roll2_pins, roll3_pins)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (game_id, frame_no) DO UPDATE SET
       roll1 = excluded.roll1,
       roll2 = excluded.roll2,
       roll3 = excluded.roll3,
       roll1_pins = excluded.roll1_pins,
       roll2_pins = excluded.roll2_pins,
       roll3_pins = excluded.roll3_pins`,
    gameId,
    frame.frameNo,
    frame.roll1,
    frame.roll2,
    frame.roll3,
    frame.roll1Pins,
    frame.roll2Pins,
    frame.roll3Pins,
  );
}

/** Removes a frame, e.g. to undo its first roll. */
export async function deleteFrame(
  db: SQLiteDatabase,
  gameId: string,
  frameNo: number,
): Promise<void> {
  await db.runAsync(
    'DELETE FROM frames WHERE game_id = ? AND frame_no = ?',
    gameId,
    frameNo,
  );
}
