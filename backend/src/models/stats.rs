use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DashboardStats {
    pub new_requests: i64,
    pub accepted: i64,
    pub in_transit: i64,
    pub delivered_today: i64,
    pub failed_today: i64,
    pub revenue_today: i64,
    pub unread_notifications: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CarrierStats {
    pub total_deliveries: i64,
    pub completed_deliveries: i64,
    pub failed_deliveries: i64,
    pub success_rate: f64,
    pub total_earnings: i64,
    pub monthly_earnings: i64,
    pub average_delivery_time_minutes: f64,
    pub failed_deliveries_percentage: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Earnings {
    pub deliveries_completed: i64,
    pub revenue_earned: i64,
    pub pending_payments: i64,
    pub paid_amount: i64,
}