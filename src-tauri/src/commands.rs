use tauri::State;
use crate::db::Database;
use crate::models::*;

// ── Transakcije ──
#[tauri::command]
pub fn get_transactions(db: State<Database>) -> Result<Vec<Transaction>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare(
        "SELECT id, type, amount_rsd, date, category, description, note, tags, archived              FROM transactions ORDER BY date DESC"
    ).map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| {
        Ok(Transaction {
            id: row.get(0)?,
            tx_type: row.get(1)?,
            amount_rsd: row.get(2)?,
            date: row.get(3)?,
            category: row.get(4)?,
            description: row.get(5)?,
            note: row.get(6)?,
            tags: row.get(7)?,
            archived: row.get::<_, i32>(8).map(|v| v != 0).ok(),
        })
    }).map_err(|e| e.to_string())?;
    let mut result = Vec::new();
    for row in rows {
        result.push(row.map_err(|e| e.to_string())?);
    }
    Ok(result)
}

#[tauri::command]
pub fn save_transaction(db: State<Database>, tx: Transaction) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT OR REPLACE INTO transactions              (id, type, amount_rsd, date, category, description, note, tags, archived)              VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
        rusqlite::params![
            tx.id, tx.tx_type, tx.amount_rsd, tx.date, tx.category,
            tx.description, tx.note, tx.tags,
            tx.archived.unwrap_or(false) as i32
        ],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_transaction(db: State<Database>, id: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM transactions WHERE id = ?1", [&id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ── Budžeti ──
#[tauri::command]
pub fn get_budgets(db: State<Database>) -> Result<Vec<Budget>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare(
        "SELECT id, month, year, category, limit_rsd FROM budgets"
    ).map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| Ok(Budget {
        id: row.get(0)?,
        month: row.get(1)?,
        year: row.get(2)?,
        category: row.get(3)?,
        limit_rsd: row.get(4)?,
    })).map_err(|e| e.to_string())?;
    let mut result = Vec::new();
    for row in rows { result.push(row.map_err(|e| e.to_string())?); }
    Ok(result)
}

#[tauri::command]
pub fn save_budget(db: State<Database>, budget: Budget) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT OR REPLACE INTO budgets (id, month, year, category, limit_rsd)              VALUES (?1, ?2, ?3, ?4, ?5)",
        rusqlite::params![budget.id, budget.month, budget.year, budget.category, budget.limit_rsd],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_budget(db: State<Database>, id: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM budgets WHERE id = ?1", [&id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ── Ciljevi štednje ──
#[tauri::command]
pub fn get_goals(db: State<Database>) -> Result<Vec<SavingsGoal>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare(
        "SELECT id, name, target_amount_rsd, target_date, current_amount_rsd              FROM savings_goals"
    ).map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| Ok(SavingsGoal {
        id: row.get(0)?,
        name: row.get(1)?,
        target_amount_rsd: row.get(2)?,
        target_date: row.get(3)?,
        current_amount_rsd: row.get(4)?,
    })).map_err(|e| e.to_string())?;
    let mut result = Vec::new();
    for row in rows { result.push(row.map_err(|e| e.to_string())?); }
    Ok(result)
}

#[tauri::command]
pub fn save_goal(db: State<Database>, goal: SavingsGoal) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT OR REPLACE INTO savings_goals              (id, name, target_amount_rsd, target_date, current_amount_rsd)              VALUES (?1, ?2, ?3, ?4, ?5)",
        rusqlite::params![goal.id, goal.name, goal.target_amount_rsd, goal.target_date, goal.current_amount_rsd],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_goal(db: State<Database>, id: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM savings_goals WHERE id = ?1", [&id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ── Ponavljajuće ──
#[tauri::command]
pub fn get_recurring(db: State<Database>) -> Result<Vec<Recurring>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare(
        "SELECT id, prototype_json, recurrence, next_run, active FROM recurring"
    ).map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| Ok(Recurring {
        id: row.get(0)?,
        prototype_json: row.get(1)?,
        recurrence: row.get(2)?,
        next_run: row.get(3)?,
        active: row.get::<_, i32>(4).map(|v| v != 0).ok(),
    })).map_err(|e| e.to_string())?;
    let mut result = Vec::new();
    for row in rows { result.push(row.map_err(|e| e.to_string())?); }
    Ok(result)
}

#[tauri::command]
pub fn save_recurring(db: State<Database>, recurring: Recurring) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT OR REPLACE INTO recurring (id, prototype_json, recurrence, next_run, active)              VALUES (?1, ?2, ?3, ?4, ?5)",
        rusqlite::params![
            recurring.id, recurring.prototype_json, recurring.recurrence,
            recurring.next_run, recurring.active.unwrap_or(true) as i32
        ],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_recurring(db: State<Database>, id: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM recurring WHERE id = ?1", [&id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ── Podešavanja ──
#[tauri::command]
pub fn get_settings(db: State<Database>) -> Result<Option<Settings>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare(
        "SELECT id, lang, currency, rates_eur, rates_usd, theme, encryption,              session_timeout_min, pin_hash, pin_salt FROM settings WHERE id = 'app-settings'"
    ).map_err(|e| e.to_string())?;
    let result = stmt.query_row([], |row| {
        Ok(Settings {
            id: Some(row.get(0)?),
            lang: Some(row.get(1)?),
            currency: Some(row.get(2)?),
            rates_eur: Some(row.get(3)?),
            rates_usd: Some(row.get(4)?),
            theme: Some(row.get(5)?),
            encryption: Some(row.get::<_, i32>(6)? != 0),
            session_timeout_min: Some(row.get(7)?),
            pin_hash: row.get(8)?,
            pin_salt: row.get(9)?,
        })
    });
    match result {
        Ok(s) => Ok(Some(s)),
        Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

#[tauri::command]
pub fn save_settings(db: State<Database>, settings: Settings) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let id = settings.id.as_deref().unwrap_or("app-settings");
    conn.execute(
        "INSERT OR REPLACE INTO settings              (id, lang, currency, rates_eur, rates_usd, theme, encryption,               session_timeout_min, pin_hash, pin_salt)              VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
        rusqlite::params![
            id,
            settings.lang.as_deref().unwrap_or("en"),
            settings.currency.as_deref().unwrap_or("RSD"),
            settings.rates_eur.unwrap_or(117.0),
            settings.rates_usd.unwrap_or(108.0),
            settings.theme.as_deref().unwrap_or("light"),
            settings.encryption.unwrap_or(true) as i32,
            settings.session_timeout_min.unwrap_or(15),
            settings.pin_hash,
            settings.pin_salt,
        ],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

// ── Kripto operacije ──
fn decode_key(key_b64: &str) -> Result<[u8; 32], String> {
    use base64::{engine::general_purpose::STANDARD as BASE64, Engine};
    let key_bytes = BASE64.decode(key_b64).map_err(|e| e.to_string())?;
    if key_bytes.len() != 32 {
        return Err("Neispravna dužina ključa".into());
    }
    let mut key = [0u8; 32];
    key.copy_from_slice(&key_bytes);
    Ok(key)
}

#[tauri::command]
pub fn encrypt_data(data: String, key_b64: String) -> Result<String, String> {
    let key = decode_key(&key_b64)?;
    crate::crypto::encrypt(&data, &key)
}

#[tauri::command]
pub fn decrypt_data(encoded: String, key_b64: String) -> Result<String, String> {
    let key = decode_key(&key_b64)?;
    crate::crypto::decrypt(&encoded, &key)
}

#[tauri::command]
pub fn hmac_sign_data(data: String, key_b64: String) -> Result<String, String> {
    let key = decode_key(&key_b64)?;
    crate::crypto::hmac_sign(&data, &key)
}

#[tauri::command]
pub fn hmac_verify_data(data: String, key_b64: String, signature_b64: String) -> Result<bool, String> {
    let key = decode_key(&key_b64)?;
    crate::crypto::hmac_verify(&data, &key, &signature_b64)
}

// ── PIN/Auth ──
#[tauri::command]
pub fn hash_pin(pin: String, salt_b64: String) -> Result<String, String> {
    crate::auth::hash_pin(&pin, &salt_b64)
}

#[tauri::command]
pub fn verify_pin(pin: String, hash_str: String) -> Result<bool, String> {
    crate::auth::verify_pin(&pin, &hash_str)
}

#[tauri::command]
pub fn derive_key(pin: String, salt_b64: String) -> Result<String, String> {
    use base64::{engine::general_purpose::STANDARD as BASE64, Engine};
    let key = crate::auth::derive_key(&pin, &salt_b64)?;
    Ok(BASE64.encode(key))
}

#[tauri::command]
pub fn generate_salt() -> String {
    crate::crypto::generate_salt()
}

// ── Backup ──
#[tauri::command]
pub fn export_backup(db: State<Database>) -> Result<String, String> {
    let tx = get_transactions(db.clone())?;
    let bg = get_budgets(db.clone())?;
    let gl = get_goals(db.clone())?;
    let st = get_settings(db.clone())?;
    let safe_settings = st.map(|mut s| {
        s.pin_hash = None;
        s.pin_salt = None;
        s
    });
    let backup = BackupData {
        transactions: tx,
        budgets: bg,
        goals: gl,
        settings: safe_settings,
        created_at: chrono::Utc::now().to_rfc3339(),
        version: "1.0.0".into(),
    };
    serde_json::to_string_pretty(&backup).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn import_backup(db: State<Database>, json: String) -> Result<(), String> {
    let backup: BackupData = serde_json::from_str(&json)
        .map_err(|_| "Neispravan format JSON-a".to_string())?;

    let mut settings_to_save = backup.settings;
    if let Some(ref mut s) = settings_to_save {
        let existing = get_settings(db.clone())?;
        if let Some(ref ex) = existing {
            if ex.pin_hash.is_some() {
                s.pin_hash = ex.pin_hash.clone();
                s.pin_salt = ex.pin_salt.clone();
            }
        }
    }

    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    conn.execute_batch("BEGIN TRANSACTION").map_err(|e| e.to_string())?;

    let result: Result<(), String> = (|| {
        conn.execute("DELETE FROM transactions", []).map_err(|e| e.to_string())?;
        conn.execute("DELETE FROM budgets", []).map_err(|e| e.to_string())?;
        conn.execute("DELETE FROM savings_goals", []).map_err(|e| e.to_string())?;

        for tx in &backup.transactions {
            conn.execute(
                "INSERT OR REPLACE INTO transactions (id, type, amount_rsd, date, category, description, note, tags, archived) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
                rusqlite::params![
                    tx.id, tx.tx_type, tx.amount_rsd, tx.date, tx.category,
                    tx.description, tx.note, tx.tags,
                    tx.archived.unwrap_or(false) as i32
                ],
            ).map_err(|e| e.to_string())?;
        }

        for b in &backup.budgets {
            conn.execute(
                "INSERT OR REPLACE INTO budgets (id, month, year, category, limit_rsd) VALUES (?1, ?2, ?3, ?4, ?5)",
                rusqlite::params![b.id, b.month, b.year, b.category, b.limit_rsd],
            ).map_err(|e| e.to_string())?;
        }

        for g in &backup.goals {
            conn.execute(
                "INSERT OR REPLACE INTO savings_goals (id, name, target_amount_rsd, target_date, current_amount_rsd) VALUES (?1, ?2, ?3, ?4, ?5)",
                rusqlite::params![g.id, g.name, g.target_amount_rsd, g.target_date, g.current_amount_rsd],
            ).map_err(|e| e.to_string())?;
        }

        if let Some(ref s) = settings_to_save {
            let id = s.id.as_deref().unwrap_or("app-settings");
            conn.execute(
                "INSERT OR REPLACE INTO settings (id, lang, currency, rates_eur, rates_usd, theme, encryption, session_timeout_min, pin_hash, pin_salt) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
                rusqlite::params![
                    id,
                    s.lang.as_deref().unwrap_or("en"),
                    s.currency.as_deref().unwrap_or("RSD"),
                    s.rates_eur.unwrap_or(117.0),
                    s.rates_usd.unwrap_or(108.0),
                    s.theme.as_deref().unwrap_or("light"),
                    s.encryption.unwrap_or(true) as i32,
                    s.session_timeout_min.unwrap_or(15),
                    s.pin_hash,
                    s.pin_salt,
                ],
            ).map_err(|e| e.to_string())?;
        }

        Ok(())
    })();

    match result {
        Ok(()) => {
            conn.execute_batch("COMMIT").map_err(|e| e.to_string())?;
            Ok(())
        }
        Err(e) => {
            conn.execute_batch("ROLLBACK").ok();
            Err(e)
        }
    }
}
