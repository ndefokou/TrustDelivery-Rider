use actix_web::{HttpRequest, dev::Payload, Error, FromRequest};
use uuid::Uuid;
use crate::utils::jwt;

pub struct AuthenticatedRider {
    pub rider_id: Uuid,
}

impl FromRequest for AuthenticatedRider {
    type Error = Error;
    type Future = std::future::Ready<Result<Self, Error>>;

    fn from_request(req: &HttpRequest, _payload: &mut Payload) -> Self::Future {
        let dev_mode = std::env::var("DEV_MODE").unwrap_or_else(|_| "false".to_string());
        let dev_token = std::env::var("DEV_TOKEN").unwrap_or_else(|_| "mock-token-for-development".to_string());
        
        let auth_header = req.headers().get("Authorization");
        
        match auth_header {
            Some(header_value) => {
                let header_str = header_value.to_str().unwrap_or("");
                
                if header_str.starts_with("Bearer ") {
                    let token = header_str[7..].to_string();
                    
                    // In development mode, accept the dev token
                    if dev_mode == "true" && token == dev_token {
                        // Use the seeded rider ID from mock data
                        let dev_rider_id = Uuid::parse_str("cda6730b-9d95-4c5c-9111-50f8d606a427").unwrap();
                        return std::future::ready(Ok(AuthenticatedRider {
                            rider_id: dev_rider_id,
                        }));
                    }
                    
                    match jwt::verify_token(&token) {
                        Ok(claims) => std::future::ready(Ok(AuthenticatedRider {
                            rider_id: claims.sub,
                        })),
                        Err(_) => std::future::ready(Err(actix_web::error::ErrorUnauthorized("Invalid token"))),
                    }
                } else {
                    std::future::ready(Err(actix_web::error::ErrorUnauthorized("Invalid authorization header")))
                }
            }
            None => std::future::ready(Err(actix_web::error::ErrorUnauthorized("Authorization header missing"))),
        }
    }
}