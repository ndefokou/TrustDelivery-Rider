use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;
use chrono::{DateTime, Utc};

#[allow(dead_code)]
pub type DeliveryStatus = String;

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Delivery {
    pub id: Uuid,
    #[sqlx(default)]
    pub merchant_id: Option<Uuid>,
    #[sqlx(default)]
    pub assigned_carrier_id: Option<Uuid>,
    #[sqlx(default)]
    pub assigned_to: Option<String>,
    pub customer_name: String,
    pub customer_phone: String,
    #[sqlx(default)]
    pub pickup_address: Option<String>,
    #[sqlx(default)]
    pub pickup_lat: Option<f64>,
    #[sqlx(default)]
    pub pickup_lng: Option<f64>,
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
    pub recipient_name: Option<String>,
    #[sqlx(default)]
    pub delivery_photo_url: Option<String>,
    #[sqlx(default)]
    pub signature_url: Option<String>,
    #[sqlx(default)]
    pub proof_notes: Option<String>,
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

#[allow(dead_code)]
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AcceptDeliveryRequest {
    pub delivery_id: Uuid,
}

#[allow(dead_code)]
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RejectDeliveryRequest {
    pub delivery_id: Uuid,
    #[serde(default)]
    pub reason: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateStatusRequest {
    pub status: String,
    #[serde(default)]
    pub failure_reason: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProofOfDeliveryRequest {
    pub delivery_id: Uuid,
    pub recipient_name: String,
    #[serde(default)]
    pub delivery_photo_url: Option<String>,
    #[serde(default)]
    pub signature_url: Option<String>,
    #[serde(default)]
    pub notes: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InternalAssignmentRequest {
    pub assigned_to: String,
}