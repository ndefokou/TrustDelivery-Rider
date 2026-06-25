use actix_web::{web, HttpResponse};
use serde_json::json;
use crate::config::DbPool;
use crate::models::*;
use crate::repositories::CarrierRepository;
use crate::utils::{jwt, password};

pub async fn register(
    pool: web::Data<DbPool>,
    req: web::Json<RegisterRequest>,
) -> HttpResponse {
    if req.company_name.trim().is_empty() || req.phone.trim().is_empty() || req.email.trim().is_empty() || req.password.trim().is_empty() {
        return HttpResponse::BadRequest().json(json!({ "error": "All required fields must be filled" }));
    }

    if req.password.len() < 6 {
        return HttpResponse::BadRequest().json(json!({ "error": "Password must be at least 6 characters" }));
    }

    if let Ok(Some(_)) = CarrierRepository::find_by_email(&pool, &req.email).await {
        return HttpResponse::Conflict().json(json!({ "error": "An account with this email already exists" }));
    }

    let password_hash = match password::hash_password(&req.password) {
        Ok(hash) => hash,
        Err(_) => return HttpResponse::InternalServerError().json(json!({ "error": "Failed to process password" })),
    };

    match CarrierRepository::create(
        &pool,
        &req.company_name,
        &req.phone,
        &req.email,
        &password_hash,
        req.address.as_deref(),
    ).await {
        Ok(carrier) => {
            let token = jwt::generate_token(carrier.id).unwrap_or_default();
            HttpResponse::Created().json(AuthResponse {
                token,
                carrier: carrier.into(),
            })
        }
        Err(e) => {
            let error_msg = e.to_string();
            let user_message = if error_msg.contains("carriers_phone_key") {
                "A carrier with this phone number already exists"
            } else if error_msg.contains("carriers_email_key") {
                "An account with this email already exists"
            } else {
                "Failed to create account"
            };
            HttpResponse::BadRequest().json(json!({ "error": user_message }))
        }
    }
}

pub async fn login(
    pool: web::Data<DbPool>,
    req: web::Json<LoginRequest>,
) -> HttpResponse {
    match CarrierRepository::find_by_email(&pool, &req.email).await {
        Ok(Some(carrier)) => {
            if !carrier.is_active {
                return HttpResponse::Forbidden()
                    .json(json!({ "error": "Account is suspended. Please contact support." }));
            }
            if password::verify_password(&req.password, &carrier.password_hash) {
                let token = jwt::generate_token(carrier.id).unwrap_or_default();
                HttpResponse::Ok().json(AuthResponse {
                    token,
                    carrier: carrier.into(),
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
    auth: crate::middleware::auth::AuthenticatedCarrier,
) -> HttpResponse {
    match CarrierRepository::find_by_id(&pool, auth.carrier_id).await {
        Ok(Some(carrier)) => HttpResponse::Ok().json(CarrierResponse::from(carrier)),
        Ok(None) => HttpResponse::NotFound()
            .json(json!({ "error": "Carrier not found" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn update_profile(
    pool: web::Data<DbPool>,
    auth: crate::middleware::auth::AuthenticatedCarrier,
    req: web::Json<UpdateProfileRequest>,
) -> HttpResponse {
    match CarrierRepository::update(&pool, auth.carrier_id, req.into_inner()).await {
        Ok(carrier) => HttpResponse::Ok().json(CarrierResponse::from(carrier)),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}

pub async fn change_password(
    pool: web::Data<DbPool>,
    auth: crate::middleware::auth::AuthenticatedCarrier,
    req: web::Json<ChangePasswordRequest>,
) -> HttpResponse {
    match CarrierRepository::find_by_id(&pool, auth.carrier_id).await {
        Ok(Some(carrier)) => {
            if !password::verify_password(&req.current_password, &carrier.password_hash) {
                return HttpResponse::BadRequest()
                    .json(json!({ "error": "Current password is incorrect" }));
            }
            
            let new_hash = password::hash_password(&req.new_password).unwrap_or_default();
            
            match CarrierRepository::update_password(&pool, auth.carrier_id, &new_hash).await {
                Ok(()) => HttpResponse::Ok().json(json!({ "message": "Password updated successfully" })),
                Err(e) => HttpResponse::InternalServerError()
                    .json(json!({ "error": format!("Database error: {}", e) })),
            }
        }
        Ok(None) => HttpResponse::NotFound()
            .json(json!({ "error": "Carrier not found" })),
        Err(e) => HttpResponse::InternalServerError()
            .json(json!({ "error": format!("Database error: {}", e) })),
    }
}