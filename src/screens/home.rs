use dioxus::prelude::*;

use crate::{components::SessionRow, server::get_sessions};

#[component]
pub fn Home() -> Element {
    let data = use_resource(|| async move { get_sessions().await });

    rsx! {
        div {
            class: "flex flex-col justify-between",

            match &*data.read_unchecked() {
                Some(Ok(sessions)) => rsx! {
                    for session in sessions {
                        SessionRow { key: "{session.id}", data: session.clone() }
                    }
                },
                Some(Err(e)) => rsx! { p { "Failed to load sessions: {e}" } },
                None => rsx! { p { "Loading..." } }
            }
        }
    }
}
