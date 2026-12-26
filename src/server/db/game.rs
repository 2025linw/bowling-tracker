use rusqlite::{Connection, Result};
use uuid::Uuid;

pub struct GameRow {
    pub id: Uuid,
    pub session_id: Uuid,
    pub game_no: u32,
}

pub struct FrameRow {
    pub game_id: Uuid,
    pub frame_no: u8,

    pub roll1: u8,
    pub roll2: Option<u8>,
    pub roll3: Option<u8>,
}

pub fn list_by_session(conn: &Connection, session_id: Uuid) -> Result<Vec<GameRow>> {
    todo!()
}

pub fn list_frames(conn: &Connection, game_id: Uuid) -> Result<Vec<FrameRow>> {
    todo!()
}
