use crate::models::CarrierStats;
use uuid::Uuid;

pub struct StatsRepository;

impl StatsRepository {
    pub async fn get_carrier_stats(pool: &sqlx::postgres::PgPool, carrier_id: Uuid) -> Result<CarrierStats, sqlx::Error> {
        let total_deliveries: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM deliveries WHERE assigned_carrier_id = $1"
        )
        .bind(carrier_id)
        .fetch_one(pool)
        .await?;

        let completed_deliveries: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'delivered'"
        )
        .bind(carrier_id)
        .fetch_one(pool)
        .await?;

        let failed_deliveries: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'failed'"
        )
        .bind(carrier_id)
        .fetch_one(pool)
        .await?;

        let success_rate = if total_deliveries > 0 {
            (completed_deliveries as f64 / total_deliveries as f64) * 100.0
        } else {
            0.0
        };

        let failed_deliveries_percentage = if total_deliveries > 0 {
            (failed_deliveries as f64 / total_deliveries as f64) * 100.0
        } else {
            0.0
        };

        let total_earnings: i64 = sqlx::query_scalar(
            "SELECT COALESCE(SUM(COALESCE(NULLIF(delivery_cost, 0), NULLIF(delivery_fee, 0), 0)), 0)::bigint FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'delivered'"
        )
        .bind(carrier_id)
        .fetch_one(pool)
        .await?;

        let monthly_earnings: i64 = sqlx::query_scalar(
            r#"
            SELECT COALESCE(SUM(COALESCE(NULLIF(delivery_cost, 0), NULLIF(delivery_fee, 0), 0)), 0)::bigint FROM deliveries 
            WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'delivered' 
            AND COALESCE(delivered_at, completed_at) >= NOW() - INTERVAL '30 days'
            "#
        )
        .bind(carrier_id)
        .fetch_one(pool)
        .await?;

        let avg_delivery_time: Option<f64> = sqlx::query_scalar(
            r#"
            SELECT EXTRACT(EPOCH FROM (COALESCE(delivered_at, completed_at) - assigned_at))/60.0 AS avg_minutes
            FROM deliveries 
            WHERE assigned_carrier_id = $1 
            AND LOWER(status::text) = 'delivered'
            AND assigned_at IS NOT NULL
            AND COALESCE(delivered_at, completed_at) IS NOT NULL
            "#
        )
        .bind(carrier_id)
        .fetch_optional(pool)
        .await?;

        let average_delivery_time_minutes = avg_delivery_time.unwrap_or(0.0);

        Ok(CarrierStats {
            total_deliveries,
            completed_deliveries,
            failed_deliveries,
            success_rate,
            total_earnings,
            monthly_earnings,
            average_delivery_time_minutes,
            failed_deliveries_percentage,
        })
    }
}