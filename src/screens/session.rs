use dioxus::prelude::*;
use uuid::Uuid;

use crate::{components::GameRow, server::get_session};

#[component]
pub fn Session(id: Uuid) -> Element {
    let data = use_resource(|| async move { get_session(Uuid::now_v7()).await });

    rsx! {
        div {
            class: "flex flex-col justify-between",

            match &*data.read_unchecked() {
                Some(Ok(games)) => rsx! {
                    for game in games {
                        GameRow { key: "{game.id}", data: game.clone() }
                    }
                },
                Some(Err(e)) => rsx! { p { "Failed to load games: {e}" } },
                None => rsx! { p { "Loading..." } }
            }
        }
    }
}
