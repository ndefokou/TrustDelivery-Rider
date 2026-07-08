use actix_cors::Cors;
use actix_web::{web, App, HttpServer, HttpResponse};
use dotenv::dotenv;

mod config;
mod handlers;
mod middleware;
mod models;
mod repositories;
mod services;
mod utils;

use config::create_pool;

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    dotenv().ok();
    env_logger::init();
    
    let pool = create_pool()
        .await
        .expect("Failed to create database pool");
    
    let host = std::env::var("SERVER_HOST").unwrap_or_else(|_| "0.0.0.0".to_string());
    let port = std::env::var("SERVER_PORT")
        .unwrap_or_else(|_| "8080".to_string())
        .parse::<u16>()
        .expect("Invalid port number");
    
    println!("Server running at http://{}:{}", host, port);
    
    HttpServer::new(move || {
        let cors = Cors::permissive();
        
        App::new()
            .app_data(web::Data::new(pool.clone()))
            .wrap(cors)
            .wrap(actix_web::middleware::Logger::default())
            .route("/health", web::get().to(|| async { HttpResponse::Ok().json(serde_json::json!({ "status": "healthy" })) }))
            .service(
                web::scope("/api/auth")
                    .route("/register", web::post().to(handlers::auth::register))
                    .route("/login", web::post().to(handlers::auth::login))
                    .route("/profile", web::get().to(handlers::auth::get_profile))
                    .route("/profile", web::put().to(handlers::auth::update_profile))
                    .route("/password", web::put().to(handlers::auth::change_password))
            )
            .service(
                web::scope("/api/deliveries")
                    .route("/requests", web::get().to(handlers::deliveries::get_requests))
                    .route("/active", web::get().to(handlers::deliveries::get_active))
                    .route("/summary", web::get().to(handlers::deliveries::get_summary))
                    .route("/history", web::get().to(handlers::deliveries::get_history))
                    .route("/search", web::get().to(handlers::deliveries::search_deliveries))
                    .route("/{id}", web::get().to(handlers::deliveries::get_delivery))
                    .route("/{id}/accept", web::post().to(handlers::deliveries::accept_delivery))
                    .route("/{id}/reject", web::post().to(handlers::deliveries::reject_delivery))
                    .route("/{id}/status", web::post().to(handlers::deliveries::update_status))
                    .route("/{id}/proof", web::post().to(handlers::deliveries::upload_proof))
                    .route("/{id}/assign", web::post().to(handlers::deliveries::assign_internally))
            )
            .service(
                web::scope("/api/settings")
                    .route("/coverage", web::get().to(handlers::carrier_settings::get_coverage))
                    .route("/coverage", web::put().to(handlers::carrier_settings::update_coverage))
                    .route("/pricing", web::get().to(handlers::carrier_settings::get_pricing))
                    .route("/pricing", web::put().to(handlers::carrier_settings::update_pricing))
                    .route("/zones", web::get().to(handlers::carrier_settings::get_zones))
                    .route("/capacity", web::get().to(handlers::carrier_settings::get_capacity))
                    .route("/capacity", web::put().to(handlers::carrier_settings::update_capacity))
            )
            .service(
                web::scope("/api/notifications")
                    .route("", web::get().to(handlers::notifications::get_notifications))
                    .route("/unread", web::get().to(handlers::notifications::get_unread_count))
                    .route("/read-all", web::post().to(handlers::notifications::mark_all_as_read))
                    .route("/read/{id}", web::post().to(handlers::notifications::mark_as_read))
            )
            .service(
                web::scope("/api/dashboard")
                    .route("", web::get().to(handlers::dashboard::get_dashboard))
            )
            .service(
                web::scope("/api/stats")
                    .route("", web::get().to(handlers::dashboard::get_stats))
            )
            .service(
                web::scope("/api/earnings")
                    .route("", web::get().to(handlers::carrier_settings::get_earnings))
                    .route("/pending", web::get().to(handlers::carrier_settings::get_pending_payments))
            )
    })
    .bind((host.as_str(), port))?
    .run()
    .await
}