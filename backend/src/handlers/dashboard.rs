use actix_web::{web, HttpResponse};
use serde_json::json;
use crate::config::DbPool;
use crate::repositories::*;
use crate::middleware::auth::AuthenticatedRider;
use crate::models::DashboardStats;

pub async fn get_dashboard(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
) -> HttpResponse {
    log::debug!("get_dashboard called for rider_id: {}", auth.rider_id);
    
    let delivery_summary = match DeliveryRepository::get_summary(&pool, auth.rider_id).await {
        Ok(d) => {
            log::debug!("delivery_summary: {:?}", d);
            d
        },
        Err(e) => {
            log::error!("Database error in get_summary: {}", e);
            return HttpResponse::InternalServerError()
                .json(json!({ "error": format!("Database error: {}", e) }));
        }
    };
    
    let expense_summary = match ExpenseRepository::get_summary(&pool, auth.rider_id).await {
        Ok(e) => {
            log::debug!("expense_summary: {:?}", e);
            e
        },
        Err(e) => {
            log::error!("Database error in expense_summary: {}", e);
            return HttpResponse::InternalServerError()
                .json(json!({ "error": format!("Database error: {}", e) }));
        }
    };
    
    let unread_notifications = match NotificationRepository::count_unread(&pool, auth.rider_id).await {
        Ok(c) => {
            log::debug!("unread_notifications: {}", c);
            c
        },
        Err(e) => {
            log::error!("Database error in count_unread: {}", e);
            return HttpResponse::InternalServerError()
                .json(json!({ "error": format!("Database error: {}", e) }));
        }
    };
    
    let stats = DashboardStats {
        deliveries: delivery_summary,
        expenses: expense_summary,
        unread_notifications,
    };
    
    log::debug!("Returning dashboard stats: {:?}", stats);
    
    HttpResponse::Ok().json(&stats)
}

pub async fn get_stats(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
) -> HttpResponse {
    match StatsRepository::get_rider_stats(&pool, auth.rider_id).await {
        Ok(stats) => HttpResponse::Ok().json(stats),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}