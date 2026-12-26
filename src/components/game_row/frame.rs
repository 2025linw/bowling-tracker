use dioxus::prelude::*;

use crate::models::Frame;

#[component]
pub fn FrameCard(frame: Option<Frame>, running_score: Option<u16>, is_tenth: bool) -> Element {
    let rolls = frame.map(|f| f.rolls());
    let score_text = running_score.map(|s| s.to_string()).unwrap_or_default();

    let roll_text = |idx: usize| -> String {
        let Some(r) = rolls else {
            return String::new();
        };

        match (idx, r) {
            // Spare
            (1, [Some(a), Some(b), _]) if a < 10 && a + b == 10 => "/".to_string(),
            // Tenth frame: strike, then spare on last two rolls
            (2, [Some(10), Some(b), Some(c)]) if b < 10 && b + c == 10 => "/".to_string(),
            _ => match r[idx] {
                Some(10) => "X".to_string(),
                Some(0) => "-".to_string(),
                Some(pins) => pins.to_string(),
                None => String::new(),
            },
        }
    };

    rsx! {
        div {
            class: "flex flex-col",
            class: "divide-y",

            div {
                class: "grid",
                class: "divide-x",
                class: "text-xs font-semibold",
                class: if is_tenth { "grid-cols-3" } else { "grid-cols-2" },

                span {
                    class: "aspect-square",
                    class: "flex items-center justify-center",

                    "{roll_text(0)}"
                }
                span {
                    class: "aspect-square",
                    class: "flex items-center justify-center",

                    "{roll_text(1)}"
                }
                if is_tenth {
                    span {
                        class: "aspect-square",
                        class: "flex items-center justify-center",

                        "{roll_text(2)}"
                    }
                }
            }

            span {
                class: "flex-1",
                class: "flex items-center justify-center",
                class: "text-sm font-bold",

                "{score_text}"
            }
        }
    }
}
