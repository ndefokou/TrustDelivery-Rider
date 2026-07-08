use crate::models::*;
use crate::models::stats::DashboardStats;
use chrono::Utc;

const DELIVERY_SELECT: &str = "id, merchant_id, assigned_carrier_id, assigned_to, customer_name, customer_phone, COALESCE(pickup_address, product_description) AS pickup_address, pickup_latitude::float8 AS pickup_lat, pickup_longitude::float8 AS pickup_lng, COALESCE(delivery_address_text, delivery_address) AS delivery_address, delivery_latitude::float8 AS delivery_lat, delivery_longitude::float8 AS delivery_lng, product_description, product_value::float8, COALESCE(NULLIF(delivery_cost, 0), NULLIF(delivery_fee, 0), 0)::float8 AS delivery_cost, COALESCE(distance_km, 0)::float8 AS distance_km, otp_code, LOWER(status::text) AS status, failure_reason, failure_notes, recipient_name, delivery_photo_url, signature_url, proof_notes, assigned_at, COALESCE(picked_up_at, started_at) AS picked_up_at, COALESCE(delivered_at, completed_at) AS delivered_at, created_at, updated_at, COALESCE(collect_payment, false) AS collect_payment, amount_to_collect::float8, amount_collected::float8, collection_status, collected_at";

pub struct DeliveryRepository;

#[allow(dead_code)]
impl DeliveryRepository {
    pub async fn find_new_requests(pool: &sqlx::postgres::PgPool, carrier_id: uuid::Uuid) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            &format!(
                "SELECT {} FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'awaiting_carrier_acceptance' ORDER BY created_at DESC",
                DELIVERY_SELECT
            ),
        )
        .bind(carrier_id)
        .fetch_all(pool)
        .await
    }

    pub async fn find_accepted_by_carrier(pool: &sqlx::postgres::PgPool, carrier_id: uuid::Uuid) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            &format!(
                "SELECT {} FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'accepted' ORDER BY assigned_at DESC NULLS LAST",
                DELIVERY_SELECT
            ),
        )
        .bind(carrier_id)
        .fetch_all(pool)
        .await
    }

    pub async fn find_active_by_carrier(pool: &sqlx::postgres::PgPool, carrier_id: uuid::Uuid) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            &format!(
                "SELECT {} FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) IN ('accepted', 'picked_up', 'in_transit') ORDER BY COALESCE(picked_up_at, started_at, assigned_at) DESC NULLS LAST",
                DELIVERY_SELECT
            ),
        )
        .bind(carrier_id)
        .fetch_all(pool)
        .await
    }

    pub async fn find_in_transit_by_carrier(pool: &sqlx::postgres::PgPool, carrier_id: uuid::Uuid) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            &format!(
                "SELECT {} FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'in_transit' ORDER BY COALESCE(picked_up_at, started_at) DESC NULLS LAST",
                DELIVERY_SELECT
            ),
        )
        .bind(carrier_id)
        .fetch_all(pool)
        .await
    }

    pub async fn find_delivered_by_carrier(pool: &sqlx::postgres::PgPool, carrier_id: uuid::Uuid) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            &format!(
                "SELECT {} FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'delivered' ORDER BY COALESCE(delivered_at, completed_at) DESC NULLS LAST LIMIT 50",
                DELIVERY_SELECT
            ),
        )
        .bind(carrier_id)
        .fetch_all(pool)
        .await
    }

    pub async fn find_failed_by_carrier(pool: &sqlx::postgres::PgPool, carrier_id: uuid::Uuid) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            &format!(
                "SELECT {} FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'failed' ORDER BY updated_at DESC NULLS LAST LIMIT 50",
                DELIVERY_SELECT
            ),
        )
        .bind(carrier_id)
        .fetch_all(pool)
        .await
    }

    pub async fn find_by_id_and_carrier(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid, carrier_id: uuid::Uuid) -> Result<Option<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            &format!("SELECT {} FROM deliveries WHERE id = $1 AND assigned_carrier_id = $2", DELIVERY_SELECT),
        )
        .bind(delivery_id)
        .bind(carrier_id)
        .fetch_optional(pool)
        .await
    }

    pub async fn get_dashboard_summary(pool: &sqlx::postgres::PgPool, carrier_id: uuid::Uuid) -> Result<DashboardStats, sqlx::Error> {
        let today = Utc::now().date_naive();

        let new_requests: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'awaiting_carrier_acceptance'"
        )
        .bind(carrier_id)
        .fetch_one(pool)
        .await?;

        let accepted: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'accepted'"
        )
        .bind(carrier_id)
        .fetch_one(pool)
        .await?;

        let in_transit: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) IN ('picked_up', 'in_transit')"
        )
        .bind(carrier_id)
        .fetch_one(pool)
        .await?;

        let delivered_today: i64 = sqlx::query_scalar(
            r#"SELECT COUNT(*) FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'delivered' AND DATE(COALESCE(delivered_at, completed_at)) = $2"#
        )
        .bind(carrier_id)
        .bind(today)
        .fetch_one(pool)
        .await?;

        let failed_today: i64 = sqlx::query_scalar(
            r#"SELECT COUNT(*) FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'failed' AND DATE(updated_at) = $2"#
        )
        .bind(carrier_id)
        .bind(today)
        .fetch_one(pool)
        .await?;

        let revenue_today: i64 = sqlx::query_scalar(
            r#"SELECT COALESCE(SUM(COALESCE(NULLIF(delivery_cost, 0), NULLIF(delivery_fee, 0), 0)), 0)::bigint FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) = 'delivered' AND DATE(COALESCE(delivered_at, completed_at)) = $2"#
        )
        .bind(carrier_id)
        .bind(today)
        .fetch_one(pool)
        .await?;

        let unread_notifications: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM notifications WHERE carrier_id = $1 AND is_read = false"
        )
        .bind(carrier_id)
        .fetch_one(pool)
        .await?;

        Ok(DashboardStats {
            new_requests,
            accepted,
            in_transit,
            delivered_today,
            failed_today,
            revenue_today,
            unread_notifications,
        })
    }

    pub async fn accept_delivery(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid, carrier_id: uuid::Uuid) -> Result<Delivery, sqlx::Error> {
        let now = Utc::now();
        sqlx::query_as::<_, Delivery>(
            &format!(
                "UPDATE deliveries SET status = 'accepted', assigned_at = $3, updated_at = $3 WHERE id = $1 AND assigned_carrier_id = $2 AND LOWER(status::text) = 'awaiting_carrier_acceptance' RETURNING {}",
                DELIVERY_SELECT
            ),
        )
        .bind(delivery_id)
        .bind(carrier_id)
        .bind(now)
        .fetch_one(pool)
        .await
    }

    pub async fn reject_delivery(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid, reason: Option<&str>) -> Result<Delivery, sqlx::Error> {
        let now = Utc::now();
        sqlx::query_as::<_, Delivery>(
            &format!(
                "UPDATE deliveries SET status = 'awaiting_assignment', assigned_carrier_id = NULL, assigned_at = NULL, failure_reason = $2, updated_at = $3 WHERE id = $1 AND LOWER(status::text) = 'awaiting_carrier_acceptance' RETURNING {}",
                DELIVERY_SELECT
            ),
        )
        .bind(delivery_id)
        .bind(reason)
        .bind(now)
        .fetch_one(pool)
        .await
    }

    pub async fn update_status(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid, status: &str, failure_reason: Option<&str>) -> Result<Delivery, sqlx::Error> {
        let now = Utc::now();
        let picked_up_at_fragment = if status == "picked_up" { ", picked_up_at = $4" } else { "" };
        let delivered_at_fragment = if status == "delivered" { ", delivered_at = $4" } else { "" };
        let failure_fragment = if status == "failed" { ", failure_reason = $2" } else { "" };

        let query = format!(
            "UPDATE deliveries SET status = $3{}{}{}, updated_at = $4 WHERE id = $1 RETURNING {}",
            picked_up_at_fragment, delivered_at_fragment, failure_fragment, DELIVERY_SELECT
        );

        let mut q = sqlx::query_as::<_, Delivery>(&query)
            .bind(delivery_id);

        if status == "failed" {
            q = q.bind(failure_reason);
        } else {
            q = q.bind(None::<String>);
        }

        q = q.bind(status)
         .bind(now);

        q.fetch_one(pool)
        .await
    }

    pub async fn upload_proof(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid, proof: &ProofOfDeliveryRequest) -> Result<Delivery, sqlx::Error> {
        let now = Utc::now();
        sqlx::query_as::<_, Delivery>(
            &format!(
                "UPDATE deliveries SET recipient_name = $2, delivery_photo_url = COALESCE($3, delivery_photo_url), signature_url = COALESCE($4, signature_url), proof_notes = COALESCE($5, proof_notes), updated_at = $6 WHERE id = $1 RETURNING {}",
                DELIVERY_SELECT
            ),
        )
        .bind(delivery_id)
        .bind(&proof.recipient_name)
        .bind(&proof.delivery_photo_url)
        .bind(&proof.signature_url)
        .bind(&proof.notes)
        .bind(now)
        .fetch_one(pool)
        .await
    }

    pub async fn assign_internally(pool: &sqlx::postgres::PgPool, delivery_id: uuid::Uuid, assigned_to: &str) -> Result<Delivery, sqlx::Error> {
        let now = Utc::now();
        sqlx::query_as::<_, Delivery>(
            &format!(
                "UPDATE deliveries SET assigned_to = $2, updated_at = $3 WHERE id = $1 RETURNING {}",
                DELIVERY_SELECT
            ),
        )
        .bind(delivery_id)
        .bind(assigned_to)
        .bind(now)
        .fetch_one(pool)
        .await
    }

    pub async fn get_history(pool: &sqlx::postgres::PgPool, carrier_id: uuid::Uuid, filter: &str) -> Result<Vec<Delivery>, sqlx::Error> {
        let query = match filter {
            "today" => {
                format!(
                    "SELECT {} FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) IN ('delivered', 'failed') AND DATE(COALESCE(delivered_at, completed_at)) = CURRENT_DATE ORDER BY COALESCE(delivered_at, completed_at) DESC NULLS LAST",
                    DELIVERY_SELECT
                )
            },
            "week" => {
                format!(
                    "SELECT {} FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) IN ('delivered', 'failed') AND COALESCE(delivered_at, completed_at) >= NOW() - INTERVAL '7 days' ORDER BY COALESCE(delivered_at, completed_at) DESC NULLS LAST",
                    DELIVERY_SELECT
                )
            },
            "month" => {
                format!(
                    "SELECT {} FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) IN ('delivered', 'failed') AND COALESCE(delivered_at, completed_at) >= NOW() - INTERVAL '30 days' ORDER BY COALESCE(delivered_at, completed_at) DESC NULLS LAST",
                    DELIVERY_SELECT
                )
            },
            _ => {
                format!(
                    "SELECT {} FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) IN ('delivered', 'failed') ORDER BY COALESCE(delivered_at, completed_at) DESC NULLS LAST LIMIT 100",
                    DELIVERY_SELECT
                )
            }
        };

        sqlx::query_as::<_, Delivery>(&query)
            .bind(carrier_id)
            .fetch_all(pool)
            .await
    }

    pub async fn search(pool: &sqlx::postgres::PgPool, carrier_id: uuid::Uuid, query: &str) -> Result<Vec<Delivery>, sqlx::Error> {
        sqlx::query_as::<_, Delivery>(
            &format!(
                "SELECT {} FROM deliveries WHERE assigned_carrier_id = $1 AND LOWER(status::text) IN ('delivered', 'failed') AND (customer_name ILIKE $2 OR id::text ILIKE $2) ORDER BY COALESCE(delivered_at, completed_at) DESC NULLS LAST LIMIT 50",
                DELIVERY_SELECT
            ),
        )
        .bind(carrier_id)
        .bind(format!("%{}%", query))
        .fetch_all(pool)
        .await
    }
}