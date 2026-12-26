use jiff::Timestamp;
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::models::Game;

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Session {
    pub id: Uuid,

    pub played_at: Timestamp,
    pub games_played: usize,

    pub avg_score: Option<f32>,
    pub max_score: Option<u16>,
    pub min_score: Option<u16>,

    pub avg_pin_fall: Option<f32>,
    pub total_pin_fall: Option<u16>,

    pub scores: Vec<u16>,
}

impl Session {
    pub fn from_games(id: Uuid, played_at: Timestamp, games: Vec<Game>)  -> Self{
        todo!()
    }
}

impl From<Vec<Game>> for Session {
    fn from(value: Vec<Game>) -> Self {
        let games_played = value.len();

        if games_played == 0 {
            return Self {
                id: Uuid::new_v4(),
                played_at: Timestamp::now(),
                games_played,
                avg_score: None,
                max_score: None,
                min_score: None,
                avg_pin_fall: None,
                total_pin_fall: None,
                scores: Vec::new(),
            };
        }

        let (avg_score, min_score, max_score) = value
            .iter()
            .map(Game::score)
            .fold(Option::<(f32, u16, u16, usize)>::None, |acc, score_opt| {
                if let Some(score) = score_opt {
                    Some(match acc {
                        None => (f32::from(score), score, score, 1),
                        Some((avg_sum, min, max, count)) => (
                            avg_sum + f32::from(score),
                            min.min(score),
                            max.max(score),
                            count + 1,
                        ),
                    })
                } else {
                    acc
                }
            })
            .map_or((None, None, None), |(avg_sum, min, max, count)| {
                (
                    Some(avg_sum / f32::from(count as u16)),
                    Some(min),
                    Some(max),
                )
            });
        let (avg_pin_fall, total_pin_fall) = value
            .iter()
            .fold(Option::<(f32, u16, usize)>::None, |acc, game| {
                let pin_fall = game.pin_fall();

                Some(match acc {
                    None => (f32::from(pin_fall), pin_fall, 1),
                    Some((avg_sum, total, count)) => {
                        (avg_sum + f32::from(pin_fall), total + pin_fall, count + 1)
                    }
                })
            })
            .map_or((None, None), |(avg_sum, total, count)| {
                (Some(avg_sum / f32::from(count as u16)), Some(total))
            });
        let scores = value.iter().filter_map(Game::score).collect();

        Self {
            id: Uuid::new_v4(),
            played_at: Timestamp::now(),
            games_played,
            avg_score,
            max_score,
            min_score,
            avg_pin_fall,
            total_pin_fall,
            scores,
        }
    }
}
