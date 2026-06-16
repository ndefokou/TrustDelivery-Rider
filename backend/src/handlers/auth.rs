use actix_web::{web, HttpResponse};
use serde_json::json;
use crate::config::DbPool;
use crate::models::*;
use crate::repositories::RiderRepository;
use crate::utils::{jwt, password};

pub async fn register(
    pool: web::Data<DbPool>,
    req: web::Json<RegisterRequest>,
) -> HttpResponse {
    if let Ok(Some(_)) = RiderRepository::find_by_phone(&pool, &req.phone).await {
        return HttpResponse::BadRequest()
            .json(json!({ "error": "Phone number already registered" }));
    }
    
    match RiderRepository::create(&pool, req.into_inner()).await {
        Ok(rider) => {
            let token = jwt::generate_token(rider.id).unwrap_or_default();
            HttpResponse::Ok().json(AuthResponse {
                token,
                rider: rider.into(),
            })
        }
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn login(
    pool: web::Data<DbPool>,
    req: web::Json<LoginRequest>,
) -> HttpResponse {
    match RiderRepository::find_by_email(&pool, &req.email).await {
        Ok(Some(rider)) => {
            if !rider.is_active {
                return HttpResponse::Forbidden()
                    .json(json!({ "error": "Account is suspended. Please contact support." }));
            }
            if password::verify_password(&req.password, &rider.password_hash) {
                let token = jwt::generate_token(rider.id).unwrap_or_default();
                HttpResponse::Ok().json(AuthResponse {
                    token,
                    rider: rider.into(),
                })
            } else {
                HttpResponse::Unauthorized()
                    .json(json!({ "error": "Invalid credentials" }))
            }
        }
        Ok(None) => HttpResponse::Unauthorized()
            .json(json!({ "error": "Invalid credentials" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn get_profile(
    pool: web::Data<DbPool>,
    auth: crate::middleware::auth::AuthenticatedRider,
) -> HttpResponse {
    match RiderRepository::find_by_id(&pool, auth.rider_id).await {
        Ok(Some(rider)) => HttpResponse::Ok().json(RiderResponse::from(rider)),
        Ok(None) => HttpResponse::NotFound()
            .json(json!({ "error": "Rider not found" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn update_profile(
    pool: web::Data<DbPool>,
    auth: crate::middleware::auth::AuthenticatedRider,
    req: web::Json<UpdateProfileRequest>,
) -> HttpResponse {
    match RiderRepository::update(&pool, auth.rider_id, req.into_inner()).await {
        Ok(rider) => HttpResponse::Ok().json(RiderResponse::from(rider)),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn change_password(
    pool: web::Data<DbPool>,
    auth: crate::middleware::auth::AuthenticatedRider,
    req: web::Json<ChangePasswordRequest>,
) -> HttpResponse {
    match RiderRepository::find_by_id(&pool, auth.rider_id).await {
        Ok(Some(rider)) => {
            if !password::verify_password(&req.current_password, &rider.password_hash) {
                return HttpResponse::BadRequest()
                    .json(json!({ "error": "Current password is incorrect" }));
            }
            
            let new_hash = password::hash_password(&req.new_password).unwrap_or_default();
            
            match RiderRepository::update_password(&pool, auth.rider_id, &new_hash).await {
                Ok(()) => HttpResponse::Ok().json(json!({ "message": "Password updated successfully" })),
                Err(e) => HttpResponse::InternalServerError()
                    .json(json!({ "error": format!("Database error: {}", e) })),
            }
        }
        Ok(None) => HttpResponse::NotFound()
            .json(json!({ "error": "Rider not found" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}