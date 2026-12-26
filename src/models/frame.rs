use std::fmt;

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(try_from = "RawFrame")]
pub struct Frame {
    frame_no: u8,
    rolls: [Option<u8>; 3],
}

impl Frame {
    pub fn new(frame_no: u8, rolls: [Option<u8>; 3]) -> Result<Self, FrameError> {
        use FrameError::*;

        if !(1..=10).contains(&frame_no) {
            return Err(InvalidFrameNo(frame_no));
        }
        if rolls.iter().flatten().any(|&pins| pins > 10) {
            return Err(TooManyPins);
        }

        let [first, second, third] = rolls;
        let first = first.ok_or(MissingRoll)?;

        if frame_no < 10 && first == 10 {
            // Strike: no more rolls allowed
            if second.is_some() || third.is_some() {
                return Err(UnexpectedRoll);
            }

            return Ok(Self { frame_no, rolls });
        }

        let second = second.ok_or(MissingRoll)?;
        if first < 10 && first + second > 10 {
            return Err(TooManyPins);
        }

        let earned_third = frame_no == 10 && first + second >= 10;
        match third {
            None if earned_third => Err(MissingRoll),
            Some(_) if !earned_third => Err(UnexpectedRoll),
            // Strike then non-strike: the third roll is at the same rack
            Some(third) if first == 10 && second < 10 && second + third > 10 => Err(TooManyPins),
            _ => Ok(Self { frame_no, rolls }),
        }
    }

    pub fn rolls(&self) -> [Option<u8>; 3] {
        self.rolls
    }

    pub fn pin_fall(&self) -> u16 {
        self.rolls
            .iter()
            .flatten()
            .map(|&pins| u16::from(pins))
            .sum()
    }
}

#[derive(Deserialize)]
struct RawFrame {
    frame_no: u8,
    rolls: [Option<u8>; 3],
}

impl TryFrom<RawFrame> for Frame {
    type Error = FrameError;

    fn try_from(raw: RawFrame) -> Result<Self, Self::Error> {
        Frame::new(raw.frame_no, raw.rolls)
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FrameError {
    InvalidFrameNo(u8),
    TooManyPins,
    MissingRoll,
    UnexpectedRoll,
}

impl fmt::Display for FrameError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::InvalidFrameNo(n) => write!(f, "frame {n} must be between 1 and 10"),
            Self::TooManyPins => write!(f, "more pins knocked down than were standing"),
            Self::MissingRoll => write!(f, "frame is missing a roll"),
            Self::UnexpectedRoll => write!(f, "frame has too many rolls"),
        }
    }
}

impl std::error::Error for FrameError {}
