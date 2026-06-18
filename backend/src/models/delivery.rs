use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Delivery {
    pub id: Uuid,
    pub merchant_id: Uuid,
    #[sqlx(default)]
    pub assigned_rider_id: Option<Uuid>,
    pub customer_name: String,
    pub customer_phone: String,
    pub delivery_address: String,
    #[sqlx(default)]
    pub delivery_lat: Option<f64>,
    #[sqlx(default)]
    pub delivery_lng: Option<f64>,
    pub product_description: String,
    #[sqlx(default)]
    pub product_value: f64,
    #[sqlx(default)]
    pub delivery_cost: f64,
    #[sqlx(default)]
    pub distance_km: f64,
    #[sqlx(default)]
    pub otp_code: Option<String>,
    pub status: String,
    #[sqlx(default)]
    pub failure_reason: Option<String>,
    #[sqlx(default)]
    pub failure_notes: Option<String>,
    #[sqlx(default)]
    pub assigned_at: Option<DateTime<Utc>>,
    #[sqlx(default)]
    pub picked_up_at: Option<DateTime<Utc>>,
    #[sqlx(default)]
    pub delivered_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
    #[sqlx(default)]
    pub updated_at: Option<DateTime<Utc>>,
    #[sqlx(default)]
    pub collect_payment: bool,
    #[sqlx(default)]
    pub amount_to_collect: Option<f64>,
    #[sqlx(default)]
    pub amount_collected: Option<f64>,
    #[sqlx(default)]
    pub collection_status: Option<String>,
    #[sqlx(default)]
    pub collected_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VerifyOtpRequest {
    pub delivery_id: Uuid,
    pub otp_code: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MarkFailedRequest {
    pub delivery_id: Uuid,
    pub failure_reason: String,
    pub failure_notes: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ConfirmCollectionRequest {
    pub delivery_id: Uuid,
    pub collected: bool,
    pub amount_collected: Option<i64>,
    pub rider_notes: Option<String>,
}