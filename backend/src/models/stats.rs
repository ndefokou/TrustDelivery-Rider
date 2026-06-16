use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DashboardStats {
    pub deliveries: DeliverySummary,
    pub expenses: ExpenseSummary,
    pub unread_notifications: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DeliverySummary {
    pub assigned_today: i64,
    pub in_transit: i64,
    pub completed_today: i64,
    pub failed_today: i64,
    pub today_earnings: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ExpenseSummary {
    pub total_expenses: i64,
    pub pending_expenses: i64,
    pub approved_expenses: i64,
    pub rejected_expenses: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RiderStats {
    pub total_deliveries: i64,
    pub completed_deliveries: i64,
    pub failed_deliveries: i64,
    pub success_rate: f64,
    pub total_earnings: i64,
    pub monthly_earnings: i64,
    pub average_deliveries_per_day: f64,
}