export interface RiderStats {
  total_deliveries: number;
  completed_deliveries: number;
  failed_deliveries: number;
  success_rate: number;
  total_earnings: number;
  monthly_earnings: number;
  average_deliveries_per_day: number;
}

export interface DashboardStats {
  deliveries: {
    assigned_today: number;
    in_transit: number;
    completed_today: number;
    failed_today: number;
    today_earnings: number;
  };
  expenses: {
    total_expenses: number;
    pending_expenses: number;
    approved_expenses: number;
    rejected_expenses: number;
  };
  unread_notifications: number;
}