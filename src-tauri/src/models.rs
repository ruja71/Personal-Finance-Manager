use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Transaction {
    pub id: String,
    #[serde(rename = "type")]
    pub tx_type: String,
    pub amount_rsd: f64,
    pub date: String,
    pub category: String,
    pub description: Option<String>,
    pub note: Option<String>,
    pub tags: Option<String>,
    pub archived: Option<bool>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Budget {
    pub id: String,
    pub month: i32,
    pub year: i32,
    pub category: String,
    pub limit_rsd: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SavingsGoal {
    pub id: String,
    pub name: String,
    pub target_amount_rsd: f64,
    pub target_date: String,
    pub current_amount_rsd: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Recurring {
    pub id: String,
    #[serde(rename = "prototype_json")]
    pub prototype_json: String,
    pub recurrence: String,
    pub next_run: String,
    pub active: Option<bool>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Settings {
    pub id: Option<String>,
    pub lang: Option<String>,
    pub currency: Option<String>,
    pub rates_eur: Option<f64>,
    pub rates_usd: Option<f64>,
    pub theme: Option<String>,
    pub encryption: Option<bool>,
    pub session_timeout_min: Option<i32>,
    pub pin_hash: Option<String>,
    pub pin_salt: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BackupData {
    pub transactions: Vec<Transaction>,
    pub budgets: Vec<Budget>,
    pub goals: Vec<SavingsGoal>,
    pub settings: Option<Settings>,
    pub created_at: String,
    pub version: String,
}
