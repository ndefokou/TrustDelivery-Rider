use crate::models::Notification;
use uuid::Uuid;

pub struct NotificationRepository;

impl NotificationRepository {
    pub async fn find_by_rider(pool: &sqlx::postgres::PgPool, rider_id: Uuid, limit: i64) -> Result<Vec<Notification>, sqlx::Error> {
        sqlx::query_as::<_, Notification>(
            r#"
            SELECT * FROM notifications 
            WHERE rider_id = $1 
            ORDER BY created_at DESC
            LIMIT $2
            "#,
        )
        .bind(rider_id)
        .bind(limit)
        .fetch_all(pool)
        .await
    }
    
    pub async fn mark_as_read(pool: &sqlx::postgres::PgPool, notification_id: Uuid, rider_id: Uuid) -> Result<(), sqlx::Error> {
        sqlx::query(
            "UPDATE notifications SET is_read = true WHERE id = $1 AND rider_id = $2"
        )
        .bind(notification_id)
        .bind(rider_id)
        .execute(pool)
        .await?;
        Ok(())
    }
    
    pub async fn mark_all_as_read(pool: &sqlx::postgres::PgPool, rider_id: Uuid) -> Result<(), sqlx::Error> {
        sqlx::query(
            "UPDATE notifications SET is_read = true WHERE rider_id = $1 AND is_read = false"
        )
        .bind(rider_id)
        .execute(pool)
        .await?;
        Ok(())
    }
    
    pub async fn count_unread(pool: &sqlx::postgres::PgPool, rider_id: Uuid) -> Result<i64, sqlx::Error> {
        sqlx::query_scalar(
            "SELECT COUNT(*) FROM notifications WHERE rider_id = $1 AND is_read = false"
        )
        .bind(rider_id)
        .fetch_one(pool)
        .await
    }
}