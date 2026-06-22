use crate::models::RiderStats;
use uuid::Uuid;

pub struct StatsRepository;

impl StatsRepository {
    pub async fn get_rider_stats(pool: &sqlx::postgres::PgPool, rider_id: Uuid) -> Result<RiderStats, sqlx::Error> {
        let total_deliveries: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM deliveries WHERE COALESCE(assigned_rider_id, rider_id) = $1"
        )
        .bind(rider_id)
        .fetch_one(pool)
        .await?;
        
        let completed_deliveries: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM deliveries WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) = 'delivered'"
        )
        .bind(rider_id)
        .fetch_one(pool)
        .await?;
        
        let failed_deliveries: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM deliveries WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) = 'failed'"
        )
        .bind(rider_id)
        .fetch_one(pool)
        .await?;
        
        let success_rate = if total_deliveries > 0 {
            (completed_deliveries as f64 / total_deliveries as f64) * 100.0
        } else {
            0.0
        };
        
        let total_earnings: i64 = sqlx::query_scalar(
            "SELECT COALESCE(SUM(COALESCE(delivery_cost, delivery_fee, 0)), 0)::bigint FROM deliveries WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) = 'delivered'"
        )
        .bind(rider_id)
        .fetch_one(pool)
        .await?;
        
        let monthly_earnings: i64 = sqlx::query_scalar(
            r#"
            SELECT COALESCE(SUM(COALESCE(delivery_cost, delivery_fee, 0)), 0)::bigint FROM deliveries 
            WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) = 'delivered' 
            AND COALESCE(delivered_at, completed_at) >= NOW() - INTERVAL '30 days'
            "#
        )
        .bind(rider_id)
        .fetch_one(pool)
        .await?;
        
        let days_active: i64 = sqlx::query_scalar(
            r#"
            SELECT COUNT(DISTINCT DATE(COALESCE(delivered_at, completed_at))) FROM deliveries 
            WHERE COALESCE(assigned_rider_id, rider_id) = $1 AND LOWER(status::text) = 'delivered'
            "#
        )
        .bind(rider_id)
        .fetch_one(pool)
        .await?;
        
        let average_deliveries_per_day = if days_active > 0 {
            completed_deliveries as f64 / days_active as f64
        } else {
            0.0
        };
        
        Ok(RiderStats {
            total_deliveries,
            completed_deliveries,
            failed_deliveries,
            success_rate,
            total_earnings,
            monthly_earnings,
            average_deliveries_per_day,
        })
    }
}