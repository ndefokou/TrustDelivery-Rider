use crate::models::*;
use crate::models::stats::DeliverySummary;
use chrono::Utc;
use rand::Rng;

const DELIVERY_SELECT: &str = "id, merchant_id, COALESCE(assigned_rider_id, rider_id) AS assigned_rider_id, customer_name, customer_phone, COALESCE(delivery_address_text, delivery_address) AS delivery_address, delivery_latitude::float8 AS delivery_lat, delivery_longitude::float8 AS delivery_lng, product_description, product_value::float8, COALESCE(delivery_cost, delivery_fee, 0)::float8 AS delivery_cost, COALESCE(distance_km, 0)::float8 AS distance_km, otp_code, LOWER(status::text) AS status, failure_reason, failure_notes, assigned_at, COALESCE(picked_up_at, started_at) AS picked_up_at, COALESCE(delivered_at, completed_at) AS delivered_at, created_at, updated_at, COALESCE(collect_payment, false) AS collect_payment, amount_to_collect::float8, amount_collected::float8, collection_status, collected_at";

pub struct DeliveryRepository;

impl DeliveryRepository {
    pub async fn find_assigned_by_rider(pool: &sqlx::postgres::PgPool, rider_id: uuid::Uuid) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            &format!(
                "SELECT {} FROM deliveries WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) = 'assigned' ORDER BY assigned_at DESC NULLS LAST",
                DELIVERY_SELECT
            ),
        )
        .bind(rider_id)
        .fetch_all(pool)
        .await
    }
    
    pub async fn find_in_transit_by_rider(pool: &sqlx::postgres::PgPool, rider_id: uuid::Uuid) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            &format!(
                "SELECT {} FROM deliveries WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) = 'in_transit' ORDER BY COALESCE(picked_up_at, started_at) DESC NULLS LAST",
                DELIVERY_SELECT
            ),
        )
        .bind(rider_id)
        .fetch_all(pool)
        .await
    }
    
    pub async fn find_delivered_by_rider(pool: &sqlx::postgres::PgPool, rider_id: uuid::Uuid) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            &format!(
                "SELECT {} FROM deliveries WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) = 'delivered' ORDER BY COALESCE(delivered_at, completed_at) DESC NULLS LAST LIMIT 50",
                DELIVERY_SELECT
            ),
        )
        .bind(rider_id)
        .fetch_all(pool)
        .await
    }
    
    pub async fn find_failed_by_rider(pool: &sqlx::postgres::PgPool, rider_id: uuid::Uuid) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            &format!(
                "SELECT {} FROM deliveries WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) = 'failed' ORDER BY updated_at DESC NULLS LAST LIMIT 50",
                DELIVERY_SELECT
            ),
        )
        .bind(rider_id)
        .fetch_all(pool)
        .await
    }
    
    pub async fn find_by_id_and_rider(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid, rider_id: uuid::Uuid) -> Result<Option<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            &format!("SELECT {} FROM deliveries WHERE id = $1 AND COALESCE(assigned_rider_id, rider_id) = $2", DELIVERY_SELECT),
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
            WHERE COALESCE(assigned_rider_id, rider_id) = $1 
            AND LOWER(status::text) = 'assigned'
            AND DATE(assigned_at) = $2
            "#,
        )
        .bind(rider_id)
        .bind(today)
        .fetch_one(pool)
        .await?;
        
        let in_transit: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM deliveries WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) = 'in_transit'"
        )
        .bind(rider_id)
        .fetch_one(pool)
        .await?;
        
        let completed_today: i64 = sqlx::query_scalar(
            r#"
            SELECT COUNT(*) FROM deliveries 
            WHERE COALESCE(assigned_rider_id, rider_id) = $1 
            AND LOWER(status::text) = 'delivered'
            AND DATE(COALESCE(delivered_at, completed_at)) = $2
            "#,
        )
        .bind(rider_id)
        .bind(today)
        .fetch_one(pool)
        .await?;
        
        let failed_today: i64 = sqlx::query_scalar(
            r#"
            SELECT COUNT(*) FROM deliveries 
            WHERE COALESCE(assigned_rider_id, rider_id) = $1 
            AND LOWER(status::text) = 'failed'
            AND DATE(updated_at) = $2
            "#,
        )
        .bind(rider_id)
        .bind(today)
        .fetch_one(pool)
        .await?;
        
        let today_earnings: i64 = sqlx::query_scalar(
            r#"
            SELECT COALESCE(SUM(COALESCE(delivery_cost, delivery_fee, 0)), 0)::bigint FROM deliveries 
            WHERE COALESCE(assigned_rider_id, rider_id) = $1 
            AND LOWER(status::text) = 'delivered'
            AND DATE(COALESCE(delivered_at, completed_at)) = $2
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
            &format!(
                "UPDATE deliveries SET status = 'in_transit', picked_up_at = $3, updated_at = $3 WHERE id = $1 AND COALESCE(assigned_rider_id, rider_id) = $2 AND LOWER(status::text) = 'assigned' RETURNING {}",
                DELIVERY_SELECT
            ),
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
            &format!(
                "UPDATE deliveries SET status = 'delivered', delivered_at = $2, updated_at = $2 WHERE id = $1 AND LOWER(status::text) = 'in_transit' RETURNING {}",
                DELIVERY_SELECT
            ),
        )
        .bind(delivery_id)
        .bind(now)
        .fetch_one(pool)
        .await
    }
    
    pub async fn mark_failed(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid, failure_reason: &str, failure_notes: Option<&str>) -> Result<Delivery, sqlx::Error> {
        let now = Utc::now();
        
        sqlx::query_as::<_, Delivery>(
            &format!(
                "UPDATE deliveries SET status = 'failed', failure_reason = $2, failure_notes = $3, updated_at = $4 WHERE id = $1 RETURNING {}",
                DELIVERY_SELECT
            ),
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
            "SELECT otp_code FROM deliveries WHERE id = $1 AND LOWER(status::text) = 'in_transit'"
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
                format!(
                    "SELECT {} FROM deliveries WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) IN ('delivered', 'failed') AND DATE(COALESCE(delivered_at, completed_at)) = CURRENT_DATE ORDER BY COALESCE(delivered_at, completed_at) DESC NULLS LAST",
                    DELIVERY_SELECT
                )
            },
            "week" => {
                format!(
                    "SELECT {} FROM deliveries WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) IN ('delivered', 'failed') AND COALESCE(delivered_at, completed_at) >= NOW() - INTERVAL '7 days' ORDER BY COALESCE(delivered_at, completed_at) DESC NULLS LAST",
                    DELIVERY_SELECT
                )
            },
            "month" => {
                format!(
                    "SELECT {} FROM deliveries WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) IN ('delivered', 'failed') AND COALESCE(delivered_at, completed_at) >= NOW() - INTERVAL '30 days' ORDER BY COALESCE(delivered_at, completed_at) DESC NULLS LAST",
                    DELIVERY_SELECT
                )
            },
            _ => {
                format!(
                    "SELECT {} FROM deliveries WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) IN ('delivered', 'failed') ORDER BY COALESCE(delivered_at, completed_at) DESC NULLS LAST LIMIT 100",
                    DELIVERY_SELECT
                )
            }
        };
        
        sqlx::query_as::<_, Delivery>(&query)
            .bind(rider_id)
            .fetch_all(pool)
            .await
    }
    
    pub async fn search(pool: &sqlx::postgres::PgPool, rider_id: uuid::Uuid, query: &str) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            &format!(
                "SELECT {} FROM deliveries WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) IN ('delivered', 'failed') AND (customer_name ILIKE $2 OR id::text ILIKE $2) ORDER BY COALESCE(delivered_at, completed_at) DESC NULLS LAST LIMIT 50",
                DELIVERY_SELECT
            ),
        )
        .bind(rider_id)
        .bind(format!("%{}%", query))
        .fetch_all(pool)
        .await
    }
    
    pub async fn confirm_collection(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid, collected: bool, amount_collected: i64, rider_notes: Option<&str>) -> Result<Delivery, sqlx::Error> {
        let now = Utc::now();
        let collection_status = if collected { "collected" } else { "not_collected" };
        
        sqlx::query_as::<_, Delivery>(
            &format!(
                "UPDATE deliveries SET collection_status = $2, amount_collected = $3, collected_at = $4, updated_at = $4 WHERE id = $1 RETURNING {}",
                DELIVERY_SELECT
            ),
        )
        .bind(delivery_id)
        .bind(collection_status)
        .bind(amount_collected)
        .bind(now)
        .fetch_one(pool)
        .await
    }
}