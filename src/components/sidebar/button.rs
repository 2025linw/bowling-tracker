use dioxus::prelude::*;

use crate::routes::{NavigateTo, Route};

#[component]
pub fn Button(children: Element, to: Option<Route>) -> Element {
    rsx! {
        button {
            class: "p-2",
            class: "text-left",
            class: "cursor-pointer select-none",

            onclick: move |_| {
                if let Some(route) = &to {
                    NavigateTo::internal(route.clone());
                }
            },

            {children}
        }
    }
}
