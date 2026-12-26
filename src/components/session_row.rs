mod badge;

use dioxus::prelude::*;
use jiff::tz::TimeZone;
use uuid::Uuid;

use super::constants::*;
use crate::{
    models::Session,
    routes::{NavigateTo, Route},
};

#[component]
pub fn SessionRow(data: Session) -> Element {
    let played_at = data
        .played_at
        .to_zoned_datetime(TimeZone::system())
        .strftime("%m/%d/%Y %H:%M");

    rsx! {
        div {
            id: "session-{data.id}",
            class: "w-full overflow-x-clip",

            onclick: move |_| {
                NavigateTo::internal(Route::Session { id: Uuid::now_v7() })
            },

            div {
                class: "{ROW_HEIGHT}",
                class: "border divide-x rounded-lg",
                class: "flex flex-row",
                class: "tabular-nums",

                div {
                    id: "session-{data.id}-header",
                    class: "h-full",
                    class: "px-4",
                    class: "flex flex-row items-center gap-4",

                    div {
                        class: "flex flex-col items-center justify-center",

                        span {
                            class: "text-xs uppercase",

                            "Played At"
                        }

                        span {
                            class: "text-base font-bold",

                            "{played_at}"
                        }
                    }

                    div {
                        class: "flex flex-col items-center justify-center",

                        span {
                            class: "text-xs uppercase",

                            "Games Played"
                        }

                        span {
                            class: "text-base font-bold",

                            "{data.games_played}"
                        }
                    }
                }

                div {
                    id: "session-{data.id}-body",
                    class: "flex-1 h-full",
                    class: "px-4",
                    class: "flex flex-row items-center justify-start gap-3",

                    for score in data.scores {
                        div {
                            class: "px-3 py-1",
                            class: "outline rounded-full",

                            "{score}"
                        }
                    }
                }

                div {
                    id: "session-{data.id}-footer",
                    class: "h-full",
                    class: "px-4",
                    class: "flex flex-row items-center gap-4",

                    div {
                        class: "flex flex-col items-center justify-center gap-1",


                        span {
                            class: "text-xs uppercase",

                            "Scores"
                        }

                        if data.games_played != 0 {
                            div {
                                class: "flex flex-row items-center justify-around",

                                badge::Badge { header: "Avg", data: data.avg_score.map_or("-".to_string(), |s| format!("{s:.1}"))}

                                badge::Badge { header: "Min", data: data.min_score.map_or("-".to_string(), |s| format!("{s:.1}"))}

                                badge::Badge { header: "Max", data: data.max_score.map_or("-".to_string(), |s| format!("{s:.1}"))}
                            }
                        }

                    }

                    div {
                        class: "flex flex-col items-center justify-center gap-1",

                        span {
                            class: "text-xs uppercase",

                            "Pin Fall"
                        }

                        div {
                            class: "flex flex-row items-center justify-around",

                            badge::Badge { header: "Avg", data: data.avg_pin_fall.unwrap().to_string() }
                            badge::Badge { header: "Total", data: data.total_pin_fall.unwrap().to_string() }
                        }
                    }
                }
            }
        }
    }
}
