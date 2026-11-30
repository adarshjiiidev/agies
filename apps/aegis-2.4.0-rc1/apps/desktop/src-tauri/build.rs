// Required by `tauri::generate_context!`. Without a build script, OUT_DIR is unset
// and macro expansion fails. Standard Tauri v2 scaffolding.
fn main() {
    tauri_build::build();
}
