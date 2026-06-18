export type DeliveryStatus = 'awaiting_assignment' | 'assigned' | 'in_transit' | 'delivered' | 'failed';

export type CollectionStatus = 'pending' | 'collected' | 'not_collected';

export interface Delivery {
  id: string;
  merchant_id: string;
  assigned_rider_id: string | null;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  delivery_lat: number | null;
  delivery_lng: number | null;
  product_description: string;
  product_value: number;
  delivery_cost: number;
  distance_km: number;
  otp_code: string | null;
  status: DeliveryStatus;
  failure_reason: string | null;
  failure_notes: string | null;
  assigned_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  created_at: string;
  updated_at: string | null;
  collect_payment: boolean;
  amount_to_collect: number | null;
  amount_collected: number | null;
  collection_status: CollectionStatus | null;
  collected_at: string | null;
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

export interface ConfirmCollectionRequest {
  delivery_id: string;
  collected: boolean;
  amount_collected?: number;
  rider_notes?: string;
}

export const FAILURE_REASONS = [
  { value: 'CUSTOMER_UNAVAILABLE', label: 'Customer Unavailable' },
  { value: 'WRONG_ADDRESS', label: 'Wrong Address' },
  { value: 'PHONE_UNREACHABLE', label: 'Phone Unreachable' },
  { value: 'CUSTOMER_REFUSED', label: 'Customer Refused Product' },
  { value: 'OTHER', label: 'Other Reason' },
] as const;

export const STATUS_COLORS: Record<DeliveryStatus, string> = {
  awaiting_assignment: 'bg-gray-100 text-gray-800',
  assigned: 'bg-blue-100 text-blue-800',
  in_transit: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
};

export const STATUS_LABELS: Record<DeliveryStatus, string> = {
  awaiting_assignment: 'Pending',
  assigned: 'Assigned',
  in_transit: 'In Transit',
  delivered: 'Delivered',
  failed: 'Failed',
};