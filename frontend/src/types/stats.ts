export interface CarrierStats {
  total_deliveries: number;
  completed_deliveries: number;
  failed_deliveries: number;
  success_rate: number;
  total_earnings: number;
  monthly_earnings: number;
  average_delivery_time_minutes: number;
  failed_deliveries_percentage: number;
}

export interface Earnings {
  deliveries_completed: number;
  revenue_earned: number;
  pending_payments: number;
  paid_amount: number;
}