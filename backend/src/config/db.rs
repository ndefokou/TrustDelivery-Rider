use sqlx::postgres::PgPoolOptions;
use std::env;

pub type DbPool = sqlx::postgres::PgPool;

pub async fn create_pool() -> Result<DbPool, sqlx::Error> {
    let database_url = env::var("DATABASE_URL").expect("DATABASE_URL must be set");
    
    PgPoolOptions::new()
        .max_connections(10)
        .connect(&database_url)
        .await
}