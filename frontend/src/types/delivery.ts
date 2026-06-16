export type DeliveryStatus = 'AWAITING_ASSIGNMENT' | 'ASSIGNED' | 'IN_TRANSIT' | 'DELIVERED' | 'FAILED';

export interface Delivery {
  id: string;
  merchant_id: string;
  rider_id: string | null;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  delivery_latitude: number | null;
  delivery_longitude: number | null;
  product_description: string;
  product_value: number;
  delivery_fee: number;
  otp_code: string | null;
  status: DeliveryStatus;
  failure_reason: string | null;
  failure_notes: string | null;
  assigned_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  expected_delivery_time: string | null;
  created_at: string;
  updated_at: string;
}

export interface DeliverySummary {
  assigned_today: number;
  in_transit: number;
  completed_today: number;
  failed_today: number;
  today_earnings: number;
}

export interface StartDeliveryRequest {
  delivery_id: string;
}

export interface VerifyOtpRequest {
  delivery_id: string;
  otp_code: string;
}

export interface MarkFailedRequest {
  delivery_id: string;
  failure_reason: string;
  failure_notes?: string;
}

export const FAILURE_REASONS = [
  { value: 'CUSTOMER_UNAVAILABLE', label: 'Customer Unavailable' },
  { value: 'WRONG_ADDRESS', label: 'Wrong Address' },
  { value: 'PHONE_UNREACHABLE', label: 'Phone Unreachable' },
  { value: 'CUSTOMER_REFUSED', label: 'Customer Refused Product' },
  { value: 'OTHER', label: 'Other Reason' },
] as const;

export const STATUS_COLORS: Record<DeliveryStatus, string> = {
  AWAITING_ASSIGNMENT: 'bg-gray-100 text-gray-800',
  ASSIGNED: 'bg-blue-100 text-blue-800',
  IN_TRANSIT: 'bg-orange-100 text-orange-800',
  DELIVERED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
};

export const STATUS_LABELS: Record<DeliveryStatus, string> = {
  AWAITING_ASSIGNMENT: 'Pending',
  ASSIGNED: 'Assigned',
  IN_TRANSIT: 'In Transit',
  DELIVERED: 'Delivered',
  FAILED: 'Failed',
};