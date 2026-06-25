use actix_web::{web, HttpResponse};
use serde_json::json;
use crate::config::DbPool;
use crate::repositories::NotificationRepository;
use crate::middleware::auth::AuthenticatedCarrier;

pub async fn get_notifications(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
) -> HttpResponse {
    match NotificationRepository::find_by_carrier(&pool, auth.carrier_id, 50).await {
        Ok(notifications) => HttpResponse::Ok().json(json!({ "notifications": notifications })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn mark_as_read(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
    path: web::Path<uuid::Uuid>,
) -> HttpResponse {
    let notification_id = path.into_inner();
    
    match NotificationRepository::mark_as_read(&pool, notification_id, auth.carrier_id).await {
        Ok(()) => HttpResponse::Ok().json(json!({ "message": "Notification marked as read" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn mark_all_as_read(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
) -> HttpResponse {
    match NotificationRepository::mark_all_as_read(&pool, auth.carrier_id).await {
        Ok(()) => HttpResponse::Ok().json(json!({ "message": "All notifications marked as read" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_unread_count(
    pool: web::Data<DbPool>,
    auth: AuthenticatedCarrier,
) -> HttpResponse {
    match NotificationRepository::count_unread(&pool, auth.carrier_id).await {
        Ok(count) => HttpResponse::Ok().json(json!({ "unread_count": count })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}