use jiff::Timestamp;
use rusqlite::{Connection, Result};
use uuid::Uuid;

use crate::models::Session;

pub struct SessionRow {
    pub id: Uuid,

    pub played_at: Timestamp,
}

pub fn list(conn: &Connection) -> Result<Vec<SessionRow>> {
    conn.prepare_cached(
        "SELECT id, played_at
        FROM sessions
        ORDER BY played_at DESC",
    )?
    .query_map([], |row| {
        Ok(SessionRow {
            id: row.get("id")?,
            played_at: row.get("played_at")?,
        })
    })?
    .collect()
}

pub fn insert(conn: &Connection, session: Session) -> Result<()> {
    conn.execute(
        "INSERT INTO sessions (id, played_at)
        VALUES ()",
        [],
    )
    .map(|_| ())
}
