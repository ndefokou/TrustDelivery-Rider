use actix_web::{web, HttpResponse};
use serde_json::json;
use crate::config::DbPool;
use crate::models::*;
use crate::repositories::ExpenseRepository;
use crate::middleware::auth::AuthenticatedRider;

pub async fn create_expense(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
    req: web::Json<CreateExpenseRequest>,
) -> HttpResponse {
    let valid_categories = ["FUEL", "MAINTENANCE", "PARKING", "PHONE_CREDIT", "OTHER"];
    if !valid_categories.contains(&req.category.as_str()) {
        return HttpResponse::BadRequest()
            .json(json!({ "error": "Invalid category. Use: FUEL, MAINTENANCE, PARKING, PHONE_CREDIT, or OTHER" }));
    }
    
    if req.amount <= 0 {
        return HttpResponse::BadRequest()
            .json(json!({ "error": "Amount must be greater than 0" }));
    }
    
    match ExpenseRepository::create(&pool, auth.rider_id, req.into_inner(), None).await {
        Ok(expense) => HttpResponse::Ok().json(json!({ "expense": expense })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_expenses(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
) -> HttpResponse {
    match ExpenseRepository::find_by_rider(&pool, auth.rider_id).await {
        Ok(expenses) => HttpResponse::Ok().json(json!({ "expenses": expenses })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_expense(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
    path: web::Path<uuid::Uuid>,
) -> HttpResponse {
    let expense_id = path.into_inner();
    
    match ExpenseRepository::find_by_id(&pool, expense_id, auth.rider_id).await {
        Ok(Some(expense)) => HttpResponse::Ok().json(json!({ "expense": expense })),
        Ok(None) => HttpResponse::NotFound().json(json!({ "error": "Expense not found" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_expense_summary(
    pool: web::Data<DbPool>,
    auth: AuthenticatedRider,
) -> HttpResponse {
    match ExpenseRepository::get_summary(&pool, auth.rider_id).await {
        Ok(summary) => HttpResponse::Ok().json(summary),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}