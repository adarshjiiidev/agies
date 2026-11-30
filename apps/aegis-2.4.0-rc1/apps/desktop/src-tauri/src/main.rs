// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::Serialize;

#[derive(Serialize)]
struct NativeHostStatus {
    host: &'static str,
    version: &'static str,
    aegis_api_url: String,
    protected_legacy_port: u16,
    single_instance_enforced: bool,
}

#[tauri::command]
fn get_native_host_status() -> NativeHostStatus {
    let api_url = std::env::var("AEGIS_API_URL")
        .unwrap_or_else(|_| "http://127.0.0.1:8770".to_string());
    NativeHostStatus {
        host: "tauri-v2-ryoku-wayland",
        version: "2.4.0",
        aegis_api_url: api_url,
        protected_legacy_port: 8765,
        single_instance_enforced: true,
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|_app, _argv, _cwd| {
            // Focus existing AEGIS window rather than spawning duplicates
        }))
        .invoke_handler(tauri::generate_handler![get_native_host_status])
        .run(tauri::generate_context!())
        .expect("error while running AEGIS native Tauri desktop application");
}
