#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod db;
mod models;
mod commands;
mod crypto;
mod auth;

use tauri::Manager;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|_app, _args, _cwd| {}))
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            let app_dir = app.path()
                .app_data_dir()
                .expect("Ne mogu da dobijem app_data_dir");
            let database = db::Database::new(app_dir);
            app.manage(database);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_transactions,
            commands::save_transaction,
            commands::delete_transaction,
            commands::get_budgets,
            commands::save_budget,
            commands::delete_budget,
            commands::get_goals,
            commands::save_goal,
            commands::delete_goal,
            commands::get_recurring,
            commands::save_recurring,
            commands::delete_recurring,
            commands::get_settings,
            commands::save_settings,
            commands::encrypt_data,
            commands::decrypt_data,
            commands::hmac_sign_data,
            commands::hmac_verify_data,
            commands::hash_pin,
            commands::verify_pin,
            commands::derive_key,
            commands::generate_salt,
            commands::export_backup,
            commands::import_backup,
        ])
        .run(tauri::generate_context!())
        .expect("Greška pri pokretanju aplikacije");
}
