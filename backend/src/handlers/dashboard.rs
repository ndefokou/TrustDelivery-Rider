use actix_web::{web, HttpResponse};
use serde_json::json;
use crate::config::DbPool;
use crate::repositories::*;
use crate::middleware::auth::AuthenticatedCarrier;

pub async fn get_dashboard(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
) -> HttpResponse {
    log::debug!("get_dashboard called for carrier_id: {}", auth.carrier_id);
    
    match DeliveryRepository::get_dashboard_summary(&pool, auth.carrier_id).await {
        Ok(stats) => HttpResponse::Ok().json(&stats),
        Err(e) => {
            log::error!("Database error in get_dashboard: {}", e);
            HttpResponse::InternalServerError()
                .json(json!({ "error": format!("Database error: {}", e) }))
        }
    }
}

pub async fn get_stats(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
) -> HttpResponse {
    match StatsRepository::get_carrier_stats(&pool, auth.carrier_id).await {
        Ok(stats) => HttpResponse::Ok().json(stats),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}