use dioxus::prelude::*;

use crate::components::Layout;
use crate::screens::*;

#[derive(Debug, Clone, Routable, PartialEq)]
#[rustfmt::skip]
pub enum Route {
    #[layout(Layout)]
    #[route("/")]
    Home {},
    #[route("/session/new")]
    NewSession,
    #[route("/game/:id")]
    Game { id: uuid::Uuid },
    #[route("/session/:id")]
    Session { id: uuid::Uuid },
    #[route("/settings")]
    Settings {},
}

pub struct NavigateTo;

impl NavigateTo {
    pub fn internal(to: Route) {
        let nav = navigator();

        nav.push(to);
    }
}
