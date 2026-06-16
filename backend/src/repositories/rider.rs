use crate::models::*;

pub struct RiderRepository;

impl RiderRepository {
    pub async fn create(pool: &sqlx::postgres::PgPool, req: RegisterRequest) -> Result<Rider, sqlx::Error> {
        let password_hash = crate::utils::password::hash_password(&req.password).map_err(|e| {
            sqlx::Error::Protocol(format!("Password hashing error: {}", e))
        })?;
        
        let id = uuid::Uuid::new_v4();
        
        sqlx::query_as::<_, Rider>(
            r#"
            INSERT INTO riders (
                id, full_name, phone, email, password_hash, national_id,
                motorbike_brand, motorbike_model, motorbike_plate,
                emergency_contact_name, emergency_contact_phone,
                is_active, is_verified
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, true, false)
            RETURNING *
            "#,
        )
        .bind(id)
        .bind(&req.full_name)
        .bind(&req.phone)
        .bind(&req.email)
        .bind(&password_hash)
        .bind(&req.national_id)
        .bind(&req.motorbike_brand)
        .bind(&req.motorbike_model)
        .bind(&req.motorbike_plate)
        .bind(&req.emergency_contact_name)
        .bind(&req.emergency_contact_phone)
        .fetch_one(pool)
        .await
    }
    
    pub async fn find_by_phone(pool: &sqlx::postgres::PgPool, phone: &str) -> Result<Option<Rider>, sqlx::Error> {
        sqlx::query_as::<_, Rider>(
            "SELECT * FROM riders WHERE phone = $1"
        )
        .bind(phone)
        .fetch_optional(pool)
        .await
    }
    
    pub async fn find_by_email(pool: &sqlx::postgres::PgPool, email: &str) -> Result<Option<Rider>, sqlx::Error> {
        sqlx::query_as::<_, Rider>(
            "SELECT * FROM riders WHERE email = $1"
        )
        .bind(email)
        .fetch_optional(pool)
        .await
    }
    
    pub async fn find_by_id(pool: &sqlx::postgres::PgPool, id: uuid::Uuid) -> Result<Option<Rider>, sqlx::Error> {
        sqlx::query_as::<_, Rider>(
            "SELECT * FROM riders WHERE id = $1"
        )
        .bind(id)
        .fetch_optional(pool)
        .await
    }
    
    pub async fn update(pool: &sqlx::postgres::PgPool, id: uuid::Uuid, req: UpdateProfileRequest) -> Result<Rider, sqlx::Error> {
        sqlx::query_as::<_, Rider>(
            r#"
            UPDATE riders SET
                full_name = COALESCE($2, full_name),
                email = COALESCE($3, email),
                national_id = COALESCE($4, national_id),
                motorbike_brand = COALESCE($5, motorbike_brand),
                motorbike_model = COALESCE($6, motorbike_model),
                motorbike_plate = COALESCE($7, motorbike_plate),
                emergency_contact_name = COALESCE($8, emergency_contact_name),
                emergency_contact_phone = COALESCE($9, emergency_contact_phone),
                profile_photo_url = COALESCE($10, profile_photo_url),
                updated_at = NOW()
            WHERE id = $1
            RETURNING *
            "#,
        )
        .bind(id)
        .bind(req.full_name)
        .bind(req.email)
        .bind(req.national_id)
        .bind(req.motorbike_brand)
        .bind(req.motorbike_model)
        .bind(req.motorbike_plate)
        .bind(req.emergency_contact_name)
        .bind(req.emergency_contact_phone)
        .bind(req.profile_photo_url)
        .fetch_one(pool)
        .await
    }
    
    pub async fn update_password(pool: &sqlx::postgres::PgPool, id: uuid::Uuid, password_hash: &str) -> Result<(), sqlx::Error> {
        sqlx::query(
            "UPDATE riders SET password_hash = $2, updated_at = NOW() WHERE id = $1"
        )
        .bind(id)
        .bind(password_hash)
        .execute(pool)
        .await?;
        Ok(())
    }
}