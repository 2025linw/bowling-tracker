mod models;

mod components;
mod routes;
mod screens;

mod app;
mod server;

fn main() {
    dioxus::launch(app::App);
}
