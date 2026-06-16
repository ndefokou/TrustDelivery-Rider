use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Rider {
    pub id: Uuid,
    pub full_name: String,
    pub phone: String,
    pub email: Option<String>,
    pub password_hash: String,
    pub national_id: Option<String>,
    pub motorbike_brand: Option<String>,
    pub motorbike_model: Option<String>,
    pub motorbike_plate: Option<String>,
    pub emergency_contact_name: Option<String>,
    pub emergency_contact_phone: Option<String>,
    pub profile_photo_url: Option<String>,
    pub is_active: bool,
    pub is_verified: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LoginRequest {
    pub phone: String,
    pub password: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RegisterRequest {
    pub full_name: String,
    pub phone: String,
    pub email: Option<String>,
    pub password: String,
    pub national_id: Option<String>,
    pub motorbike_brand: Option<String>,
    pub motorbike_model: Option<String>,
    pub motorbike_plate: Option<String>,
    pub emergency_contact_name: Option<String>,
    pub emergency_contact_phone: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AuthResponse {
    pub token: String,
    pub rider: RiderResponse,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RiderResponse {
    pub id: Uuid,
    pub full_name: String,
    pub phone: String,
    pub email: Option<String>,
    pub national_id: Option<String>,
    pub motorbike_brand: Option<String>,
    pub motorbike_model: Option<String>,
    pub motorbike_plate: Option<String>,
    pub emergency_contact_name: Option<String>,
    pub emergency_contact_phone: Option<String>,
    pub profile_photo_url: Option<String>,
    pub is_active: bool,
    pub is_verified: bool,
}

impl From<Rider> for RiderResponse {
    fn from(rider: Rider) -> Self {
        Self {
            id: rider.id,
            full_name: rider.full_name,
            phone: rider.phone,
            email: rider.email,
            national_id: rider.national_id,
            motorbike_brand: rider.motorbike_brand,
            motorbike_model: rider.motorbike_model,
            motorbike_plate: rider.motorbike_plate,
            emergency_contact_name: rider.emergency_contact_name,
            emergency_contact_phone: rider.emergency_contact_phone,
            profile_photo_url: rider.profile_photo_url,
            is_active: rider.is_active,
            is_verified: rider.is_verified,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateProfileRequest {
    pub full_name: Option<String>,
    pub email: Option<String>,
    pub national_id: Option<String>,
    pub motorbike_brand: Option<String>,
    pub motorbike_model: Option<String>,
    pub motorbike_plate: Option<String>,
    pub emergency_contact_name: Option<String>,
    pub emergency_contact_phone: Option<String>,
    pub profile_photo_url: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChangePasswordRequest {
    pub current_password: String,
    pub new_password: String,
}