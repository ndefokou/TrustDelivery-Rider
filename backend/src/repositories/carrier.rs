use crate::models::*;
use uuid::Uuid;

pub struct CarrierRepository;

impl CarrierRepository {
    pub async fn create(
        pool: &sqlx::postgres::PgPool,
        company_name: &str,
        phone: &str,
        email: &str,
        password_hash: &str,
        address: Option<&str>,
    ) -> Result<Carrier, sqlx::Error> {
        sqlx::query_as::<_, Carrier>(
            r#"
            INSERT INTO carriers (company_name, phone, email, password_hash, address, coverage_zones, is_active, is_verified, created_at, updated_at)
            VALUES ($1, $2, $3, $4, $5, '[]'::jsonb, true, false, NOW(), NOW())
            RETURNING *
            "#,
        )
        .bind(company_name)
        .bind(phone)
        .bind(email)
        .bind(password_hash)
        .bind(address)
        .fetch_one(pool)
        .await
    }

    pub async fn find_by_email(pool: &sqlx::postgres::PgPool, email: &str) -> Result<Option<Carrier>, sqlx::Error> {
        sqlx::query_as::<_, Carrier>(
            "SELECT * FROM carriers WHERE email = $1"
        )
        .bind(email)
        .fetch_optional(pool)
        .await
    }

    pub async fn find_by_id(pool: &sqlx::postgres::PgPool, id: Uuid) -> Result<Option<Carrier>, sqlx::Error> {
        sqlx::query_as::<_, Carrier>(
            "SELECT * FROM carriers WHERE id = $1"
        )
        .bind(id)
        .fetch_optional(pool)
        .await
    }

    pub async fn update(pool: &sqlx::postgres::PgPool, id: Uuid, req: UpdateProfileRequest) -> Result<Carrier, sqlx::Error> {
        let coverage_json = req.coverage_zones
            .map(|zones| serde_json::to_value(&zones).unwrap_or(serde_json::Value::Array(vec![])));

        sqlx::query_as::<_, Carrier>(
            r#"
            UPDATE carriers SET
                company_name = COALESCE($2, company_name),
                email = COALESCE($3, email),
                address = COALESCE($4, address),
                coverage_zones = COALESCE($5::jsonb, coverage_zones),
                max_capacity = COALESCE($6, max_capacity),
                base_fee = COALESCE($7, base_fee),
                price_per_km = COALESCE($8, price_per_km),
                updated_at = NOW()
            WHERE id = $1
            RETURNING *
            "#,
        )
        .bind(id)
        .bind(&req.company_name)
        .bind(&req.email)
        .bind(&req.address)
        .bind(coverage_json)
        .bind(req.max_capacity)
        .bind(req.base_fee)
        .bind(req.price_per_km)
        .fetch_one(pool)
        .await
    }

    pub async fn update_password(pool: &sqlx::postgres::PgPool, id: Uuid, password_hash: &str) -> Result<(), sqlx::Error> {
        sqlx::query(
            "UPDATE carriers SET password_hash = $2, updated_at = NOW() WHERE id = $1"
        )
        .bind(id)
        .bind(password_hash)
        .execute(pool)
        .await?;
        Ok(())
    }

    pub async fn get_coverage_zones(pool: &sqlx::postgres::PgPool, id: Uuid) -> Result<Option<serde_json::Value>, sqlx::Error> {
        let row: Option<(Option<serde_json::Value>,)> = sqlx::query_as(
            "SELECT coverage_zones FROM carriers WHERE id = $1"
        )
        .bind(id)
        .fetch_optional(pool)
        .await?;
        Ok(row.and_then(|r| r.0))
    }

    pub async fn update_coverage_zones(pool: &sqlx::postgres::PgPool, id: Uuid, zones: &[String]) -> Result<Carrier, sqlx::Error> {
        let zones_json = serde_json::to_value(zones).unwrap_or(serde_json::Value::Array(vec![]));
        sqlx::query_as::<_, Carrier>(
            "UPDATE carriers SET coverage_zones = $2::jsonb, updated_at = NOW() WHERE id = $1 RETURNING *"
        )
        .bind(id)
        .bind(zones_json)
        .fetch_one(pool)
        .await
    }

    pub async fn get_pricing(pool: &sqlx::postgres::PgPool, id: Uuid) -> Result<Option<(Option<f64>, Option<f64>)>, sqlx::Error> {
        sqlx::query_as::<_, (Option<f64>, Option<f64>)>(
            "SELECT base_fee, price_per_km FROM carriers WHERE id = $1"
        )
        .bind(id)
        .fetch_optional(pool)
        .await
    }

    pub async fn update_pricing(pool: &sqlx::postgres::PgPool, id: Uuid, base_fee: Option<f64>, price_per_km: Option<f64>) -> Result<Carrier, sqlx::Error> {
        sqlx::query_as::<_, Carrier>(
            "UPDATE carriers SET base_fee = COALESCE($2, base_fee), price_per_km = COALESCE($3, price_per_km), updated_at = NOW() WHERE id = $1 RETURNING *"
        )
        .bind(id)
        .bind(base_fee)
        .bind(price_per_km)
        .fetch_one(pool)
        .await
    }

    pub async fn get_capacity(pool: &sqlx::postgres::PgPool, id: Uuid) -> Result<Option<(Option<i32>, i64)>, sqlx::Error> {
        let max_cap: Option<(Option<i32>,)> = sqlx::query_as(
            "SELECT max_capacity FROM carriers WHERE id = $1"
        )
        .bind(id)
        .fetch_optional(pool)
        .await?;

        let active_count: (i64,) = sqlx::query_as(
            "SELECT COUNT(*) FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) IN ('awaiting_carrier_acceptance', 'accepted', 'picked_up', 'in_transit')"
        )
        .bind(id)
        .fetch_one(pool)
        .await?;

        Ok(max_cap.map(|r| (r.0, active_count.0)))
    }

    pub async fn update_capacity(pool: &sqlx::postgres::PgPool, id: Uuid, max_capacity: i32) -> Result<Carrier, sqlx::Error> {
        sqlx::query_as::<_, Carrier>(
            "UPDATE carriers SET max_capacity = $2, updated_at = NOW() WHERE id = $1 RETURNING *"
        )
        .bind(id)
        .bind(max_capacity)
        .fetch_one(pool)
        .await
    }

    pub async fn get_earnings(pool: &sqlx::postgres::PgPool, id: Uuid) -> Result<Earnings, sqlx::Error> {
        let deliveries_completed: (i64,) = sqlx::query_as(
            "SELECT COUNT(*) FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'delivered'"
        )
        .bind(id)
        .fetch_one(pool)
        .await?;

        let revenue_earned: (i64,) = sqlx::query_as(
            "SELECT COALESCE(SUM(COALESCE(NULLIF(delivery_cost, 0), NULLIF(delivery_fee, 0), 0)), 0)::bigint FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'delivered'"
        )
        .bind(id)
        .fetch_one(pool)
        .await?;

        let pending_payments: (i64,) = sqlx::query_as(
            "SELECT COALESCE(SUM(COALESCE(NULLIF(delivery_cost, 0), NULLIF(delivery_fee, 0), 0)), 0)::bigint FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'delivered' AND COALESCE(collection_status, 'pending') = 'pending'"
        )
        .bind(id)
        .fetch_one(pool)
        .await?;

        let paid_amount: (i64,) = sqlx::query_as(
            "SELECT COALESCE(SUM(COALESCE(NULLIF(delivery_cost, 0), NULLIF(delivery_fee, 0), 0)), 0)::bigint FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'delivered' AND COALESCE(collection_status, 'pending') = 'collected'"
        )
        .bind(id)
        .fetch_one(pool)
        .await?;

        Ok(Earnings {
            deliveries_completed: deliveries_completed.0,
            revenue_earned: revenue_earned.0,
            pending_payments: pending_payments.0,
            paid_amount: paid_amount.0,
        })
    }
}