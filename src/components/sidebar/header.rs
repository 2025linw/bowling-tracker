use dioxus::prelude::*;

use crate::routes::Route;

#[component]
pub fn Header() -> Element {
    let nav = navigator();

    rsx! {
        div {
            class: "p-2",
            class: "cursor-pointer select-none",
            onclick: move |_| {
                nav.push(NavigationTarget::Internal(Route::Home {}));
            },

            "Bowling Tracker"
        }
    }
}
