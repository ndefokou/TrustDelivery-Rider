use crate::models::*;
use crate::models::stats::DeliverySummary;
use chrono::Utc;
use rand::Rng;

pub struct DeliveryRepository;

impl DeliveryRepository {
    pub async fn find_assigned_by_rider(pool: &sqlx::postgres::PgPool, rider_id: uuid::Uuid) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            r#"
            SELECT * FROM deliveries 
            WHERE rider_id = $1 AND status = 'ASSIGNED'
            ORDER BY assigned_at DESC
            "#,
        )
        .bind(rider_id)
        .fetch_all(pool)
        .await
    }
    
    pub async fn find_in_transit_by_rider(pool: &sqlx::postgres::PgPool, rider_id: uuid::Uuid) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            r#"
            SELECT * FROM deliveries 
            WHERE rider_id = $1 AND status = 'IN_TRANSIT'
            ORDER BY started_at DESC
            "#,
        )
        .bind(rider_id)
        .fetch_all(pool)
        .await
    }
    
    pub async fn find_delivered_by_rider(pool: &sqlx::postgres::PgPool, rider_id: uuid::Uuid) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            r#"
            SELECT * FROM deliveries 
            WHERE rider_id = $1 AND status = 'DELIVERED'
            ORDER BY completed_at DESC
            LIMIT 50
            "#,
        )
        .bind(rider_id)
        .fetch_all(pool)
        .await
    }
    
    pub async fn find_failed_by_rider(pool: &sqlx::postgres::PgPool, rider_id: uuid::Uuid) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            r#"
            SELECT * FROM deliveries 
            WHERE rider_id = $1 AND status = 'FAILED'
            ORDER BY updated_at DESC
            LIMIT 50
            "#,
        )
        .bind(rider_id)
        .fetch_all(pool)
        .await
    }
    
    pub async fn find_by_id_and_rider(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid, rider_id: uuid::Uuid) -> Result<Option<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            "SELECT * FROM deliveries WHERE id = $1 AND rider_id = $2"
        )
        .bind(delivery_id)
        .bind(rider_id)
        .fetch_optional(pool)
        .await
    }
    
    pub async fn get_summary(pool: &sqlx::postgres::PgPool, rider_id: uuid::Uuid) -> Result<DeliverySummary, sqlx::Error> {
        let today = Utc::now().date_naive();
        
        let assigned_today: i64 = sqlx::query_scalar(
            r#"
            SELECT COUNT(*) FROM deliveries 
            WHERE rider_id = $1 
            AND status = 'ASSIGNED'
            AND DATE(assigned_at) = $2
            "#,
        )
        .bind(rider_id)
        .bind(today)
        .fetch_one(pool)
        .await?;
        
        let in_transit: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM deliveries WHERE rider_id = $1 AND status = 'IN_TRANSIT'"
        )
        .bind(rider_id)
        .fetch_one(pool)
        .await?;
        
        let completed_today: i64 = sqlx::query_scalar(
            r#"
            SELECT COUNT(*) FROM deliveries 
            WHERE rider_id = $1 
            AND status = 'DELIVERED'
            AND DATE(completed_at) = $2
            "#,
        )
        .bind(rider_id)
        .bind(today)
        .fetch_one(pool)
        .await?;
        
        let failed_today: i64 = sqlx::query_scalar(
            r#"
            SELECT COUNT(*) FROM deliveries 
            WHERE rider_id = $1 
            AND status = 'FAILED'
            AND DATE(updated_at) = $2
            "#,
        )
        .bind(rider_id)
        .bind(today)
        .fetch_one(pool)
        .await?;
        
        let today_earnings: i64 = sqlx::query_scalar(
            r#"
            SELECT COALESCE(SUM(delivery_fee), 0)::bigint FROM deliveries 
            WHERE rider_id = $1 
            AND status = 'DELIVERED'
            AND DATE(completed_at) = $2
            "#,
        )
        .bind(rider_id)
        .bind(today)
        .fetch_one(pool)
        .await?;
        
        Ok(DeliverySummary {
            assigned_today,
            in_transit,
            completed_today,
            failed_today,
            today_earnings,
        })
    }
    
    pub async fn start_delivery(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid, rider_id: uuid::Uuid) -> Result<Delivery, sqlx::Error> {
        let now = Utc::now();
        
        sqlx::query_as::<_, Delivery>(
            r#"
            UPDATE deliveries SET
                status = 'IN_TRANSIT',
                started_at = $3,
                updated_at = $3
            WHERE id = $1 AND rider_id = $2 AND status = 'ASSIGNED'
            RETURNING *
            "#,
        )
        .bind(delivery_id)
        .bind(rider_id)
        .bind(now)
        .fetch_one(pool)
        .await
    }
    
    pub async fn complete_delivery(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid) -> Result<Delivery, sqlx::Error> {
        let now = Utc::now();
        
        sqlx::query_as::<_, Delivery>(
            r#"
            UPDATE deliveries SET
                status = 'DELIVERED',
                completed_at = $2,
                updated_at = $2
            WHERE id = $1 AND status = 'IN_TRANSIT'
            RETURNING *
            "#,
        )
        .bind(delivery_id)
        .bind(now)
        .fetch_one(pool)
        .await
    }
    
    pub async fn mark_failed(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid, failure_reason: &str, failure_notes: Option<&str>) -> Result<Delivery, sqlx::Error> {
        let now = Utc::now();
        
        sqlx::query_as::<_, Delivery>(
            r#"
            UPDATE deliveries SET
                status = 'FAILED',
                failure_reason = $2,
                failure_notes = $3,
                updated_at = $4
            WHERE id = $1
            RETURNING *
            "#,
        )
        .bind(delivery_id)
        .bind(failure_reason)
        .bind(failure_notes)
        .bind(now)
        .fetch_one(pool)
        .await
    }
    
    pub async fn verify_otp(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid, otp_code: &str) -> Result<bool, sqlx::Error> {
        let result: Option<String> = sqlx::query_scalar(
            "SELECT otp_code FROM deliveries WHERE id = $1 AND status = 'IN_TRANSIT'"
        )
        .bind(delivery_id)
        .fetch_optional(pool)
        .await?;
        
        match result {
            Some(stored_otp) => Ok(stored_otp == otp_code),
            None => Ok(false),
        }
    }
    
    pub async fn generate_otp(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid) -> Result<String, sqlx::Error> {
        let otp = format!("{:04}", rand::thread_rng().gen_range(1000..9999));
        
        sqlx::query(
            "UPDATE deliveries SET otp_code = $2 WHERE id = $1"
        )
        .bind(delivery_id)
        .bind(&otp)
        .execute(pool)
        .await?;
        
        Ok(otp)
    }
    
    pub async fn get_history(pool: &sqlx::postgres::PgPool, rider_id: uuid::Uuid, filter: &str) -> Result<Vec<Delivery>, sqlx::Error> {
        let query = match filter {
            "today" => {
                r#"
                SELECT * FROM deliveries 
                WHERE rider_id = $1 
                AND status IN ('DELIVERED', 'FAILED')
                AND DATE(completed_at) = CURRENT_DATE
                ORDER BY completed_at DESC
                "#
            },
            "week" => {
                r#"
                SELECT * FROM deliveries 
                WHERE rider_id = $1 
                AND status IN ('DELIVERED', 'FAILED')
                AND completed_at >= NOW() - INTERVAL '7 days'
                ORDER BY completed_at DESC
                "#
            },
            "month" => {
                r#"
                SELECT * FROM deliveries 
                WHERE rider_id = $1 
                AND status IN ('DELIVERED', 'FAILED')
                AND completed_at >= NOW() - INTERVAL '30 days'
                ORDER BY completed_at DESC
                "#
            },
            _ => {
                r#"
                SELECT * FROM deliveries 
                WHERE rider_id = $1 
                AND status IN ('DELIVERED', 'FAILED')
                ORDER BY completed_at DESC
                LIMIT 100
                "#
            }
        };
        
        sqlx::query_as::<_, Delivery>(query)
            .bind(rider_id)
            .fetch_all(pool)
            .await
    }
    
    pub async fn search(pool: &sqlx::postgres::PgPool, rider_id: uuid::Uuid, query: &str) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            r#"
            SELECT * FROM deliveries 
            WHERE rider_id = $1 
            AND status IN ('DELIVERED', 'FAILED')
            AND (customer_name ILIKE $2 OR id::text ILIKE $2)
            ORDER BY completed_at DESC
            LIMIT 50
            "#,
        )
        .bind(rider_id)
        .bind(format!("%{}%", query))
        .fetch_all(pool)
        .await
    }
}