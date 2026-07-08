use actix_web::{web, HttpResponse};
use serde_json::json;
use crate::config::DbPool;
use crate::repositories::CarrierRepository;
use crate::middleware::auth::AuthenticatedCarrier;
use crate::models::{UpdateCoverageRequest, UpdatePricingRequest, UpdateCapacityRequest, CarrierResponse};

pub async fn get_coverage(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
) -> HttpResponse {
    match CarrierRepository::get_coverage_zones(&pool, auth.carrier_id).await {
        Ok(zones) => HttpResponse::Ok().json(json!({ "coverage_zones": zones.unwrap_or(serde_json::Value::Array(vec![])) })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn update_coverage(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
    req: web::Json<UpdateCoverageRequest>,
) -> HttpResponse {
    match CarrierRepository::update_coverage_zones(&pool, auth.carrier_id, &req.coverage_zones).await {
        Ok(carrier) => HttpResponse::Ok().json(json!({ "carrier": CarrierResponse::from(carrier) })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_pricing(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
) -> HttpResponse {
    match CarrierRepository::get_pricing(&pool, auth.carrier_id).await {
        Ok(pricing) => HttpResponse::Ok().json(json!({
            "base_fee": pricing.as_ref().and_then(|p| p.0),
            "price_per_km": pricing.as_ref().and_then(|p| p.1)
        })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

/// Yaoundé reference zone pricing (read-only, centrally configured).
pub async fn get_zones() -> HttpResponse {
    HttpResponse::Ok().json(json!({ "zones": crate::services::zone_pricing::zones() }))
}

pub async fn update_pricing(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
    req: web::Json<UpdatePricingRequest>,
) -> HttpResponse {
    match CarrierRepository::update_pricing(&pool, auth.carrier_id, req.base_fee, req.price_per_km).await {
        Ok(carrier) => HttpResponse::Ok().json(json!({ "carrier": CarrierResponse::from(carrier) })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_capacity(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
) -> HttpResponse {
    match CarrierRepository::get_capacity(&pool, auth.carrier_id).await {
        Ok(capacity) => HttpResponse::Ok().json(json!({
            "max_capacity": capacity.as_ref().and_then(|c| c.0),
            "active_deliveries": capacity.as_ref().map(|c| c.1).unwrap_or(0)
        })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn update_capacity(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
    req: web::Json<UpdateCapacityRequest>,
) -> HttpResponse {
    match CarrierRepository::update_capacity(&pool, auth.carrier_id, req.max_capacity).await {
        Ok(carrier) => HttpResponse::Ok().json(json!({ "carrier": CarrierResponse::from(carrier) })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_earnings(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
) -> HttpResponse {
    match CarrierRepository::get_earnings(&pool, auth.carrier_id).await {
        Ok(earnings) => HttpResponse::Ok().json(earnings),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_pending_payments(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
) -> HttpResponse {
    match CarrierRepository::get_earnings(&pool, auth.carrier_id).await {
        Ok(earnings) => HttpResponse::Ok().json(json!({ "pending": earnings.pending_payments })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}