use dioxus::prelude::*;

use crate::{components::Sidebar, routes::Route};

#[component]
pub fn Layout() -> Element {
    rsx! {
        div {
            class: "w-full h-full",
            class: "flex flex-row",

            Sidebar {},

            div {
                class: "flex-1",

                Outlet::<Route>{}
            }
        }
    }
}
