export interface Notification {
  id: string;
  rider_id: string;
  title: string;
  message: string;
  notification_type: string;
  related_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface NotificationResponse {
  notifications: Notification[];
}

export type NotificationType = 'DELIVERY_ASSIGNED' | 'DELIVERY_UPDATED' | 'EXPENSE_APPROVED' | 'EXPENSE_REJECTED' | 'SYSTEM';

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  DELIVERY_ASSIGNED: 'Delivery Assigned',
  DELIVERY_UPDATED: 'Delivery Updated',
  EXPENSE_APPROVED: 'Expense Approved',
  EXPENSE_REJECTED: 'Expense Rejected',
  SYSTEM: 'System',
};