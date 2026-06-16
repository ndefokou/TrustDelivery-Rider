use actix_web::{web, HttpResponse};
use serde_json::json;
use crate::config::DbPool;
use crate::models::*;
use crate::repositories::DeliveryRepository;
use crate::middleware::auth::AuthenticatedRider;

pub async fn get_deliveries(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
    path: web::Path<String>,
) -> HttpResponse {
    let status = path.into_inner();
    log::debug!("get_deliveries called with status: {}, rider_id: {}", status, auth.rider_id);
    
    let result = match status.as_str() {
        "assigned" => DeliveryRepository::find_assigned_by_rider(&pool, auth.rider_id).await,
        "in-transit" => DeliveryRepository::find_in_transit_by_rider(&pool, auth.rider_id).await,
        "delivered" => DeliveryRepository::find_delivered_by_rider(&pool, auth.rider_id).await,
        "failed" => DeliveryRepository::find_failed_by_rider(&pool, auth.rider_id).await,
        _ => {
            return HttpResponse::BadRequest()
                .json(json!({ "error": "Invalid status. Use: assigned, in-transit, delivered, or failed" }));
        }
    };
    
    match result {
        Ok(deliveries) => {
            log::debug!("Successfully retrieved {} deliveries", deliveries.len());
            HttpResponse::Ok().json(json!({ "deliveries": deliveries }))
        }
        Err(e) => {
            log::error!("Database error in get_deliveries: {}", e);
            HttpResponse::InternalServerError()
                .json(json!({ "error": format!("Database error: {}", e) }))
        }
    }
}

pub async fn get_delivery(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
    path: web::Path<uuid::Uuid>,
) -> HttpResponse {
    let delivery_id = path.into_inner();
    
    match DeliveryRepository::find_by_id_and_rider(&pool, delivery_id, auth.rider_id).await {
        Ok(Some(delivery)) => HttpResponse::Ok().json(json!({ "delivery": delivery })),
        Ok(None) => HttpResponse::NotFound()
            .json(json!({ "error": "Delivery not found" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_summary(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
) -> HttpResponse {
    match DeliveryRepository::get_summary(&pool, auth.rider_id).await {
        Ok(summary) => HttpResponse::Ok().json(summary),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn start_delivery(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
    path: web::Path<uuid::Uuid>,
) -> HttpResponse {
    let delivery_id = path.into_inner();
    
    match DeliveryRepository::find_by_id_and_rider(&pool, delivery_id, auth.rider_id).await {
        Ok(Some(delivery)) => {
            if delivery.status != "ASSIGNED" {
                return HttpResponse::BadRequest()
                    .json(json!({ "error": "Delivery is not in ASSIGNED status" }));
            }
            
            match DeliveryRepository::start_delivery(&pool, delivery_id, auth.rider_id).await {
                Ok(updated) => {
                    let otp = DeliveryRepository::generate_otp(&pool, delivery_id).await.unwrap_or_default();
                    HttpResponse::Ok().json(json!({
                        "message": "Delivery started successfully",
                        "delivery": updated,
                        "otp": otp
                    }))
                }
                Err(e) => HttpResponse::InternalServerError()
                    .json(json!({ "error": format!("Database error: {}", e) })),
            }
        }
        Ok(None) => HttpResponse::NotFound()
            .json(json!({ "error": "Delivery not found" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn verify_otp(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
    req: web::Json<VerifyOtpRequest>,
) -> HttpResponse {
    match DeliveryRepository::find_by_id_and_rider(&pool, req.delivery_id, auth.rider_id).await {
        Ok(Some(delivery)) => {
            if delivery.status != "IN_TRANSIT" {
                return HttpResponse::BadRequest()
                    .json(json!({ "error": "Delivery is not in IN_TRANSIT status" }));
            }
            
            match DeliveryRepository::verify_otp(&pool, req.delivery_id, &req.otp_code).await {
                Ok(true) => {
                    match DeliveryRepository::complete_delivery(&pool, req.delivery_id).await {
                        Ok(updated) => HttpResponse::Ok().json(json!({
                            "message": "Delivery completed successfully",
                            "delivery": updated
                        })),
                        Err(e) => HttpResponse::InternalServerError()
                            .json(json!({ "error": format!("Database error: {}", e) })),
                    }
                }
                Ok(false) => HttpResponse::BadRequest()
                    .json(json!({ "error": "Invalid OTP code" })),
                Err(e) => HttpResponse::InternalServerError()
                    .json(json!({ "error": format!("Database error: {}", e) })),
            }
        }
        Ok(None) => HttpResponse::NotFound()
            .json(json!({ "error": "Delivery not found" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn mark_failed(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
    req: web::Json<MarkFailedRequest>,
) -> HttpResponse {
    match DeliveryRepository::find_by_id_and_rider(&pool, req.delivery_id, auth.rider_id).await {
        Ok(Some(delivery)) => {
            if delivery.status != "ASSIGNED" && delivery.status != "IN_TRANSIT" {
                return HttpResponse::BadRequest()
                    .json(json!({ "error": "Delivery cannot be marked as failed" }));
            }
            
            match DeliveryRepository::mark_failed(
                &pool, 
                req.delivery_id, 
                &req.failure_reason, 
                req.failure_notes.as_deref()
            ).await {
                Ok(updated) => HttpResponse::Ok().json(json!({
                    "message": "Delivery marked as failed",
                    "delivery": updated
                })),
                Err(e) => HttpResponse::InternalServerError()
                    .json(json!({ "error": format!("Database error: {}", e) })),
            }
        }
        Ok(None) => HttpResponse::NotFound()
            .json(json!({ "error": "Delivery not found" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_history(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
    query: web::Query<std::collections::HashMap<String, String>>,
) -> HttpResponse {
    let filter = query.get("filter").map(|s| s.as_str()).unwrap_or("all");
    
    match DeliveryRepository::get_history(&pool, auth.rider_id, filter).await {
        Ok(deliveries) => HttpResponse::Ok().json(json!({ "deliveries": deliveries })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn search_deliveries(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
    query: web::Query<std::collections::HashMap<String, String>>,
) -> HttpResponse {
    let search_query = query.get("q").map(|s| s.as_str()).unwrap_or("");
    
    match DeliveryRepository::search(&pool, auth.rider_id, search_query).await {
        Ok(deliveries) => HttpResponse::Ok().json(json!({ "deliveries": deliveries })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}