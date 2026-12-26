use rusqlite::Connection;
use uuid::Uuid;

use crate::{
    models::{Frame, FrameError, Game, Session},
    server::db,
};

#[derive(Debug)]
pub enum RepoError {
    NotFound(Uuid),
    Invalid(FrameError),
    Corrupt {
        game_id: Uuid,
        frame_no: u8,
        source: FrameError,
    },
    Db(rusqlite::Error),
}

impl From<rusqlite::Error> for RepoError {
    fn from(e: rusqlite::Error) -> Self {
        Self::Db(e)
    }
}

pub type Result<T> = std::result::Result<T, RepoError>;

pub fn get_sessions() -> Result<Vec<Session>> {
    let conn = db::conn();

    db::session::list(&conn)?
        .into_iter()
        .map(|row| {
            let games = load_games(&conn, row.id)?;

            Ok(Session::from_games(row.id, row.played_at, games))
        })
        .collect()
}

fn load_games(conn: &Connection, session_id: Uuid) -> Result<Vec<Game>> {
    db::game::list_by_session(conn, session_id)?
        .into_iter()
        .map(|game| {
            let mut frames = [None; 10];
            for f in db::game::list_frames(conn, game.id)? {
                let frame = Frame::new(f.frame_no, [Some(f.roll1), f.roll2, f.roll3]).map_err(
                    |source| RepoError::Corrupt {
                        game_id: game.id,
                        frame_no: f.frame_no,
                        source,
                    },
                )?;

                frames[usize::from(f.frame_no) - 1] = Some(frame);
            }

            Ok(Game {
                id: game.id,
                game_no: game.game_no,
                frames,
            })
        })
        .collect()
}
