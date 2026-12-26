mod button;
mod header;

use dioxus::prelude::*;

use crate::routes::Route;

const ELEMENT_NAME: &str = "sidebar";

#[component]
pub fn Sidebar() -> Element {
    rsx! {
        div {
            id: "{ELEMENT_NAME}",
            class: "basis-xs h-full",
            class: "flex flex-col justify-between gap-2",
            class: "py-2 px-1",

            div {
                id: "{ELEMENT_NAME}-header",

                header::Header {}
            }


            div {
                class: "flex-1",
                class: "flex flex-col",

                button::Button {
                    to: Some(Route::NewSession {}),

                    "New Session",
                }

                button::Button {
                    "Statistics",
                }
            }

            div {
                id: "{ELEMENT_NAME}-header",

                button::Button {
                    to: Some(Route::Settings {}),

                    "Settings",
                }
            }
        }
    }
}
