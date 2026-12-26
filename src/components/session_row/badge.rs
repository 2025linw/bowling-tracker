use dioxus::prelude::*;

#[component]
pub fn Badge(header: String, data: String) -> Element {
    rsx! {
        div {
            class: "p-2",
            class: "border rounded",
            class: "flex flex-col items-center justify-center",

            span {
                class: "text-xs uppercase",

                "{header}"
            }

            span {
                class: "text-base font-bold",

                "{data}"
            }
        }
    }
}
