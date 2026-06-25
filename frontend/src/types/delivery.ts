export type DeliveryStatus = 'awaiting_carrier_acceptance' | 'accepted' | 'picked_up' | 'in_transit' | 'delivered' | 'failed';

export interface Delivery {
  id: string;
  merchant_id: string | null;
  assigned_carrier_id: string | null;
  assigned_to: string | null;
  customer_name: string;
  customer_phone: string;
  pickup_address: string | null;
  pickup_lat: number | null;
  pickup_lng: number | null;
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
  recipient_name: string | null;
  delivery_photo_url: string | null;
  signature_url: string | null;
  proof_notes: string | null;
  assigned_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  created_at: string;
  updated_at: string | null;
  collect_payment: boolean;
  amount_to_collect: number | null;
  amount_collected: number | null;
  collection_status: string | null;
}

export interface DeliverySummary {
  new_requests: number;
  accepted: number;
  in_transit: number;
  delivered_today: number;
  failed_today: number;
  revenue_today: number;
  unread_notifications: number;
}

export interface AcceptDeliveryRequest {
  delivery_id: string;
}

export interface RejectDeliveryRequest {
  delivery_id: string;
  reason?: string;
}

export interface UpdateStatusRequest {
  status: 'picked_up' | 'in_transit' | 'delivered' | 'failed';
  failure_reason?: string;
}

export interface ProofOfDeliveryRequest {
  delivery_id: string;
  recipient_name: string;
  delivery_photo_url?: string;
  signature_url?: string;
  notes?: string;
}

export interface InternalAssignmentRequest {
  assigned_to: string;
}

export const STATUS_COLORS: Record<DeliveryStatus, string> = {
  awaiting_carrier_acceptance: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  picked_up: 'bg-purple-100 text-purple-800',
  in_transit: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
};

export const STATUS_LABELS: Record<DeliveryStatus, string> = {
  awaiting_carrier_acceptance: 'New Request',
  accepted: 'Accepted',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  delivered: 'Delivered',
  failed: 'Failed',
};