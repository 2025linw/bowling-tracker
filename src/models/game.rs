use serde::{Deserialize, Serialize};
use uuid::Uuid;

use super::frame::Frame;

const FRAME_COUNT: usize = 10;

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct Game {
    pub id: Uuid,
    pub game_no: u32,
    pub frames: [Option<Frame>; 10],
}

impl Game {
    pub fn new() -> Self {
        Self {
            id: Uuid::now_v7(),
            game_no: 1,
            frames: [None; 10],
        }
    }

    pub fn game_no(&self) -> u32 {
        self.game_no
    }

    pub fn score(&self) -> Option<u16> {
        self.score_scan()[FRAME_COUNT - 1]
    }

    pub fn score_scan(&self) -> [Option<u16>; FRAME_COUNT] {
        let mut rolls = Vec::with_capacity(21);

        // Flatten the rolls into a single sequence.
        for frame in self.frames.iter().map_while(Option::as_ref) {
            rolls.extend(frame.rolls().into_iter().flatten().map(u16::from));
        }

        // Score the frames
        let mut scores = [None; FRAME_COUNT];
        let mut score = 0;
        let mut start = 0;
        for frame_score in &mut scores {
            let (used, counted) = match &rolls[start..] {
                [10, ..] => (1, 3),
                [a, b, ..] if a + b == 10 => (2, 3),
                [_, _, ..] => (2, 2),
                _ => break,
            };

            let Some(counted_rolls) = rolls.get(start..start + counted) else {
                break;
            };

            score += counted_rolls.iter().sum::<u16>();
            *frame_score = Some(score);
            start += used;
        }

        scores
    }

    pub fn pin_fall(&self) -> u16 {
        self.frames.iter().flatten().map(Frame::pin_fall).sum()
    }
}
