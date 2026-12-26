mod frame;

use dioxus::prelude::*;

use super::constants::*;
use crate::models::Game;

#[component]
pub fn GameRow(data: Game) -> Element {
    let scores = data.score_scan();

    rsx! {
        div {
            id: "game-{data.id}",
            class: "w-full overflow-x-clip",

            div {
                class: "{ROW_HEIGHT}",
                class: "border divide-x rounded-lg",
                class: "grid grid-cols-[2.5rem_repeat(9,minmax(0,2fr))_minmax(0,3fr)_3.5rem]",
                class: "tabular-nums",

                div {
                    class: "flex items-center justify-center",
                    class: "font-semibold text-sm",

                    "{data.game_no()}"
                }

                for (i, &frame) in data.frames.iter().enumerate() {
                    frame::FrameCard { frame, running_score: scores[i], is_tenth: i == 9 }
                }

                div {
                    class: "px-1",
                    class: "flex flex-col items-center justify-center",

                    span {
                        class: "text-xs uppercase",

                        "Total"
                    }
                    span {
                        class: "text-base font-bold",

                        if let Some(score) = data.score() {

                            "{score}"
                        }
                    }
                }
            }
        }
    }
}
