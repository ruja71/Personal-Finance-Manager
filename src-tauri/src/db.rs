use rusqlite::Connection;
use std::path::PathBuf;
use std::sync::Mutex;

pub struct Database {
    pub conn: Mutex<Connection>,
}

impl Database {
    pub fn new(app_dir: PathBuf) -> Self {
        std::fs::create_dir_all(&app_dir)
            .expect("Ne mogu da kreiram app direktorijum");
        let db_path = app_dir.join("finansije.db");
        let conn = Connection::open(&db_path)
            .expect("Ne mogu da otvorim bazu podataka");
        conn.execute_batch(
            "PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;"
        ).expect("Pragma konfiguracija neuspešna");
        Self::init_tables(&conn);
        Self { conn: Mutex::new(conn) }
    }

    fn init_tables(conn: &Connection) {
        conn.execute_batch("
            CREATE TABLE IF NOT EXISTS settings (
                id TEXT PRIMARY KEY,
                lang TEXT NOT NULL DEFAULT 'sr',
                currency TEXT NOT NULL DEFAULT 'RSD',
                rates_eur REAL NOT NULL DEFAULT 117.0,
                rates_usd REAL NOT NULL DEFAULT 108.0,
                theme TEXT NOT NULL DEFAULT 'light',
                encryption INTEGER NOT NULL DEFAULT 1,
                session_timeout_min INTEGER NOT NULL DEFAULT 15,
                pin_hash TEXT,
                pin_salt TEXT
            );
            CREATE TABLE IF NOT EXISTS transactions (
                id TEXT PRIMARY KEY,
                type TEXT NOT NULL,
                amount_rsd REAL NOT NULL,
                date TEXT NOT NULL,
                category TEXT NOT NULL,
                description TEXT,
                note TEXT,
                tags TEXT,
                archived INTEGER NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS budgets (
                id TEXT PRIMARY KEY,
                month INTEGER NOT NULL,
                year INTEGER NOT NULL,
                category TEXT NOT NULL,
                limit_rsd REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS savings_goals (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                target_amount_rsd REAL NOT NULL,
                target_date TEXT NOT NULL,
                current_amount_rsd REAL NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS recurring (
                id TEXT PRIMARY KEY,
                prototype_json TEXT NOT NULL,
                recurrence TEXT NOT NULL,
                next_run TEXT NOT NULL,
                active INTEGER NOT NULL DEFAULT 1
            );
        CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
            CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category);
            CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
            CREATE INDEX IF NOT EXISTS idx_budgets_month_year ON budgets(month, year);
            CREATE INDEX IF NOT EXISTS idx_recurring_next_run ON recurring(next_run);
        ").expect("Inicijalizacija tabela neuspešna");
    }
}
