use crate::models::*;
use crate::models::stats::ExpenseSummary;
use uuid::Uuid;
use chrono::Utc;

pub struct ExpenseRepository;

impl ExpenseRepository {
    pub async fn create(pool: &sqlx::postgres::PgPool, rider_id: Uuid, req: CreateExpenseRequest, receipt_url: Option<String>) -> Result<Expense, sqlx::Error> {
        let id = Uuid::new_v4();
        let now = Utc::now();
        
        sqlx::query_as::<_, Expense>(
            r#"
            INSERT INTO expenses (
                id, rider_id, category, amount, description, 
                receipt_url, status, created_at, updated_at
            )
            VALUES ($1, $2, $3, $4, $5, $6, 'PENDING', $7, $7)
            RETURNING *
            "#,
        )
        .bind(id)
        .bind(rider_id)
        .bind(&req.category)
        .bind(req.amount)
        .bind(&req.description)
        .bind(receipt_url)
        .bind(now)
        .fetch_one(pool)
        .await
    }
    
    pub async fn find_by_rider(pool: &sqlx::postgres::PgPool, rider_id: Uuid) -> Result<Vec<Expense>, sqlx::Error> {
        sqlx::query_as::<_, Expense>(
            r#"
            SELECT * FROM expenses 
            WHERE rider_id = $1 
            ORDER BY created_at DESC
            LIMIT 100
            "#,
        )
        .bind(rider_id)
        .fetch_all(pool)
        .await
    }
    
    pub async fn find_by_id(pool: &sqlx::postgres::PgPool, expense_id: Uuid, rider_id: Uuid) -> Result<Option<Expense>, sqlx::Error> {
        sqlx::query_as::<_, Expense>(
            "SELECT * FROM expenses WHERE id = $1 AND rider_id = $2"
        )
        .bind(expense_id)
        .bind(rider_id)
        .fetch_optional(pool)
        .await
    }
    
    pub async fn get_summary(pool: &sqlx::postgres::PgPool, rider_id: Uuid) -> Result<ExpenseSummary, sqlx::Error> {
        let total_expenses: i64 = sqlx::query_scalar(
            "SELECT COALESCE(SUM(amount), 0)::bigint FROM expenses WHERE rider_id = $1"
        )
        .bind(rider_id)
        .fetch_one(pool)
        .await?;
        
        let pending_expenses: i64 = sqlx::query_scalar(
            "SELECT COALESCE(SUM(amount), 0)::bigint FROM expenses WHERE rider_id = $1 AND status = 'PENDING'"
        )
        .bind(rider_id)
        .fetch_one(pool)
        .await?;
        
        let approved_expenses: i64 = sqlx::query_scalar(
            "SELECT COALESCE(SUM(amount), 0)::bigint FROM expenses WHERE rider_id = $1 AND status = 'APPROVED'"
        )
        .bind(rider_id)
        .fetch_one(pool)
        .await?;
        
        let rejected_expenses: i64 = sqlx::query_scalar(
            "SELECT COALESCE(SUM(amount), 0)::bigint FROM expenses WHERE rider_id = $1 AND status = 'REJECTED'"
        )
        .bind(rider_id)
        .fetch_one(pool)
        .await?;
        
        Ok(ExpenseSummary {
            total_expenses,
            pending_expenses,
            approved_expenses,
            rejected_expenses,
        })
    }
}