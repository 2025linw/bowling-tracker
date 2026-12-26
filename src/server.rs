#[cfg(feature = "server")]
mod db;
#[cfg(feature = "server")]
mod repo;

use dioxus::prelude::*;
use jiff::Timestamp;
use uuid::Uuid;

use crate::models::{Frame, Game, Session};

#[cfg(feature = "server")]
impl From<repo::RepoError> for ServerFnError {
    fn from(e: repo::RepoError) -> Self {
        use repo::RepoError::*;

        let (code, message) = match &e {
            NotFound(id) => (404, format!("session {id} not found")),
            Invalid(fe) => (400, fe.to_string()),
            Corrupt { .. } | Db(_) => {
                eprintln!("internal error: {e:?}");

                (500, "internal server error".into())
            }
        };

        ServerFnError::ServerError {
            message,
            code,
            details: None,
        }
    }
}

fn create_session() -> Session {
    Session {
        id: Uuid::now_v7(),

        played_at: Timestamp::now(),
        games_played: 3,

        avg_score: Some(300f32),
        max_score: Some(300),
        min_score: Some(300),

        avg_pin_fall: Some(120f32),
        total_pin_fall: Some(360),

        scores: vec![300, 300, 300],
    }
}

fn create_game(n: u32) -> Game {
    Game {
        id: Uuid::now_v7(),
        game_no: n,
        frames: [
            Some(Frame::new(1, [Some(9), Some(1), None]).unwrap()),
            Some(Frame::new(2, [Some(9), Some(1), None]).unwrap()),
            Some(Frame::new(3, [Some(9), Some(1), None]).unwrap()),
            Some(Frame::new(4, [Some(9), Some(1), None]).unwrap()),
            Some(Frame::new(5, [Some(9), Some(1), None]).unwrap()),
            Some(Frame::new(6, [Some(9), Some(1), None]).unwrap()),
            Some(Frame::new(7, [Some(9), Some(1), None]).unwrap()),
            Some(Frame::new(8, [Some(9), Some(1), None]).unwrap()),
            Some(Frame::new(9, [Some(9), Some(1), None]).unwrap()),
            Some(Frame::new(10, [Some(5), Some(4), None]).unwrap()),
        ],
    }
}

#[get("/api/sessions")]
pub async fn get_sessions() -> Result<Vec<Session>, ServerFnError> {
    let data = vec![create_session(), create_session(), create_session()];

    let sessions = repo::get_sessions()?;

    Ok(data)
}

#[get("/api/sessions/:id")]
pub async fn get_session(id: Uuid) -> Result<Vec<Game>, ServerFnError> {
    println!("Requested session {id}");
    let data: Vec<Game> = vec![create_game(1), create_game(2)];

    Ok(data)
}
