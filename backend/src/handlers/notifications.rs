use actix_web::{web, HttpResponse};
use serde_json::json;
use crate::config::DbPool;
use crate::repositories::NotificationRepository;
use crate::middleware::auth::AuthenticatedRider;

pub async fn get_notifications(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
) -> HttpResponse {
    match NotificationRepository::find_by_rider(&pool, auth.rider_id, 50).await {
        Ok(notifications) => HttpResponse::Ok().json(json!({ "notifications": notifications })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn mark_as_read(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
    path: web::Path<uuid::Uuid>,
) -> HttpResponse {
    let notification_id = path.into_inner();
    
    match NotificationRepository::mark_as_read(&pool, notification_id, auth.rider_id).await {
        Ok(()) => HttpResponse::Ok().json(json!({ "message": "Notification marked as read" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn mark_all_as_read(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
) -> HttpResponse {
    match NotificationRepository::mark_all_as_read(&pool, auth.rider_id).await {
        Ok(()) => HttpResponse::Ok().json(json!({ "message": "All notifications marked as read" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_unread_count(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
) -> HttpResponse {
    match NotificationRepository::count_unread(&pool, auth.rider_id).await {
        Ok(count) => HttpResponse::Ok().json(json!({ "unread_count": count })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}