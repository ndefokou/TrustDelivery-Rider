use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Carrier {
    pub id: Uuid,
    pub company_name: String,
    pub phone: String,
    pub email: Option<String>,
    pub password_hash: String,
    pub address: Option<String>,
    pub coverage_zones: Option<serde_json::Value>,
    pub max_capacity: Option<i32>,
    pub base_fee: Option<f64>,
    pub price_per_km: Option<f64>,
    pub performance_score: Option<f64>,
    pub total_deliveries: Option<i32>,
    pub completed_deliveries: Option<i32>,
    pub failed_deliveries: Option<i32>,
    pub total_revenue: Option<f64>,
    pub is_active: bool,
    pub is_verified: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LoginRequest {
    pub email: String,
    pub password: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AuthResponse {
    pub token: String,
    pub carrier: CarrierResponse,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CarrierResponse {
    pub id: Uuid,
    pub company_name: String,
    pub phone: String,
    pub email: Option<String>,
    pub address: Option<String>,
    pub coverage_zones: Vec<String>,
    pub max_capacity: Option<i32>,
    pub base_fee: Option<f64>,
    pub price_per_km: Option<f64>,
    pub performance_score: Option<f64>,
    pub total_deliveries: Option<i32>,
    pub completed_deliveries: Option<i32>,
    pub failed_deliveries: Option<i32>,
    pub total_revenue: Option<f64>,
    pub is_active: bool,
    pub is_verified: bool,
}

impl From<Carrier> for CarrierResponse {
    fn from(carrier: Carrier) -> Self {
        let coverage_zones = carrier.coverage_zones
            .and_then(|v| v.as_array().cloned())
            .unwrap_or_default()
            .into_iter()
            .filter_map(|v| v.as_str().map(|s| s.to_string()))
            .collect();

        Self {
            id: carrier.id,
            company_name: carrier.company_name,
            phone: carrier.phone,
            email: carrier.email,
            address: carrier.address,
            coverage_zones,
            max_capacity: carrier.max_capacity,
            base_fee: carrier.base_fee,
            price_per_km: carrier.price_per_km,
            performance_score: carrier.performance_score,
            total_deliveries: carrier.total_deliveries,
            completed_deliveries: carrier.completed_deliveries,
            failed_deliveries: carrier.failed_deliveries,
            total_revenue: carrier.total_revenue,
            is_active: carrier.is_active,
            is_verified: carrier.is_verified,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateProfileRequest {
    pub company_name: Option<String>,
    pub email: Option<String>,
    pub address: Option<String>,
    pub coverage_zones: Option<Vec<String>>,
    pub max_capacity: Option<i32>,
    pub base_fee: Option<f64>,
    pub price_per_km: Option<f64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RegisterRequest {
    pub company_name: String,
    pub phone: String,
    pub email: String,
    pub password: String,
    pub address: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChangePasswordRequest {
    pub current_password: String,
    pub new_password: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateCoverageRequest {
    pub coverage_zones: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdatePricingRequest {
    pub base_fee: Option<f64>,
    pub price_per_km: Option<f64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateCapacityRequest {
    pub max_capacity: i32,
}