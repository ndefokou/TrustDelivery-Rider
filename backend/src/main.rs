use actix_cors::Cors;
use actix_web::{web, App, HttpServer, HttpResponse};
use dotenv::dotenv;

mod config;
mod handlers;
mod middleware;
mod models;
mod repositories;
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
                    .route("/summary", web::get().to(handlers::deliveries::get_summary))
                    .route("/history", web::get().to(handlers::deliveries::get_history))
                    .route("/search", web::get().to(handlers::deliveries::search_deliveries))
                    .route("/detail/{id}", web::get().to(handlers::deliveries::get_delivery))
                    .route("/start/{id}", web::post().to(handlers::deliveries::start_delivery))
                    .route("/verify-otp", web::post().to(handlers::deliveries::verify_otp))
                    .route("/mark-failed", web::post().to(handlers::deliveries::mark_failed))
                    .route("/confirm-collection", web::post().to(handlers::deliveries::confirm_collection))
                    .route("/{status}", web::get().to(handlers::deliveries::get_deliveries))
            )
            .service(
                web::scope("/api/expenses")
                    .route("", web::post().to(handlers::expenses::create_expense))
                    .route("", web::get().to(handlers::expenses::get_expenses))
                    .route("/summary", web::get().to(handlers::expenses::get_expense_summary))
                    .route("/{id}", web::get().to(handlers::expenses::get_expense))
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
    })
    .bind((host.as_str(), port))?
    .run()
    .await
}