use dioxus::prelude::*;

use crate::models::Game;

#[component]
pub fn NewSession() -> Element {
    let game = use_signal(|| Game::new());

    rsx! {}
}
