use actix_web::{web, HttpResponse};
use serde_json::json;
use crate::config::DbPool;
use crate::models::*;
use crate::repositories::DeliveryRepository;
use crate::middleware::auth::AuthenticatedCarrier;

pub async fn get_requests(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
) -> HttpResponse {
    match DeliveryRepository::find_new_requests(&pool, auth.carrier_id).await {
        Ok(deliveries) => HttpResponse::Ok().json(json!({ "deliveries": deliveries })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_active(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
) -> HttpResponse {
    match DeliveryRepository::find_active_by_carrier(&pool, auth.carrier_id).await {
        Ok(deliveries) => HttpResponse::Ok().json(json!({ "deliveries": deliveries })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_delivery(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
    path: web::Path<uuid::Uuid>,
) -> HttpResponse {
    let delivery_id = path.into_inner();
    
    match DeliveryRepository::find_by_id_and_carrier(&pool, delivery_id, auth.carrier_id).await {
        Ok(Some(delivery)) => HttpResponse::Ok().json(json!({ "delivery": delivery })),
        Ok(None) => HttpResponse::NotFound()
            .json(json!({ "error": "Delivery not found" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_summary(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
) -> HttpResponse {
    match DeliveryRepository::get_dashboard_summary(&pool, auth.carrier_id).await {
        Ok(summary) => HttpResponse::Ok().json(summary),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn accept_delivery(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
    path: web::Path<uuid::Uuid>,
) -> HttpResponse {
    let delivery_id = path.into_inner();
    
    match DeliveryRepository::accept_delivery(&pool, delivery_id, auth.carrier_id).await {
        Ok(delivery) => HttpResponse::Ok().json(json!({
            "message": "Delivery accepted successfully",
            "delivery": delivery
        })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn reject_delivery(
    pool: web::Data<DbPool>,
    _auth: AuthenticatedCarrier,
    path: web::Path<uuid::Uuid>,
    query: web::Query<std::collections::HashMap<String, String>>,
) -> HttpResponse {
    let delivery_id = path.into_inner();
    let reason = query.get("reason").map(|s| s.as_str());
    
    match DeliveryRepository::reject_delivery(&pool, delivery_id, reason).await {
        Ok(delivery) => HttpResponse::Ok().json(json!({
            "message": "Delivery rejected",
            "delivery": delivery
        })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn update_status(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
    path: web::Path<uuid::Uuid>,
    req: web::Json<UpdateStatusRequest>,
) -> HttpResponse {
    let delivery_id = path.into_inner();
    
    let valid_statuses = ["picked_up", "in_transit", "delivered", "failed"];
    if !valid_statuses.contains(&req.status.as_str()) {
        return HttpResponse::BadRequest()
            .json(json!({ "error": "Invalid status. Use: picked_up, in_transit, delivered, or failed" }));
    }
    
    match DeliveryRepository::find_by_id_and_carrier(&pool, delivery_id, auth.carrier_id).await {
        Ok(Some(_delivery)) => {
            let failure_reason = if req.status == "failed" { req.failure_reason.as_deref() } else { None };
            match DeliveryRepository::update_status(&pool, delivery_id, &req.status, failure_reason).await {
                Ok(updated) => HttpResponse::Ok().json(json!({
                    "message": "Status updated successfully",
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

pub async fn upload_proof(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
    req: web::Json<ProofOfDeliveryRequest>,
) -> HttpResponse {
    match DeliveryRepository::find_by_id_and_carrier(&pool, req.delivery_id, auth.carrier_id).await {
        Ok(Some(_)) => {
            match DeliveryRepository::upload_proof(&pool, req.delivery_id, &req.into_inner()).await {
                Ok(delivery) => HttpResponse::Ok().json(json!({
                    "message": "Proof of delivery uploaded",
                    "delivery": delivery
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

pub async fn assign_internally(
    pool: web::Data<DbPool>,
    _auth: AuthenticatedCarrier,
    path: web::Path<uuid::Uuid>,
    req: web::Json<InternalAssignmentRequest>,
) -> HttpResponse {
    let delivery_id = path.into_inner();
    
    match DeliveryRepository::assign_internally(&pool, delivery_id, &req.assigned_to).await {
        Ok(delivery) => HttpResponse::Ok().json(json!({
            "message": "Internal assignment updated",
            "delivery": delivery
        })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_history(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
    query: web::Query<std::collections::HashMap<String, String>>,
) -> HttpResponse {
    let filter = query.get("filter").map(|s| s.as_str()).unwrap_or("all");
    
    match DeliveryRepository::get_history(&pool, auth.carrier_id, filter).await {
        Ok(deliveries) => HttpResponse::Ok().json(json!({ "deliveries": deliveries })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn search_deliveries(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
    query: web::Query<std::collections::HashMap<String, String>>,
) -> HttpResponse {
    let search_query = query.get("q").map(|s| s.as_str()).unwrap_or("");
    
    match DeliveryRepository::search(&pool, auth.carrier_id, search_query).await {
        Ok(deliveries) => HttpResponse::Ok().json(json!({ "deliveries": deliveries })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}