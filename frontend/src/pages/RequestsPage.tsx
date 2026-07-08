import { useState } from 'react';
import { useDeliveryRequests } from '@/hooks';
import { deliveryApi } from '@/utils/api';
import { formatCurrency, formatRelativeTime } from '@/utils/format';
import { STATUS_COLORS, STATUS_LABELS } from '@/types';
import type { Delivery } from '@/types';
import { Badge } from '@/components';

export function RequestsPage() {
  const { deliveries, isLoading, error, refetch } = useDeliveryRequests();
  const [accepting, setAccepting] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<string | null>(null);

  const handleAccept = async (id: string) => {
    setAccepting(id);
    try {
      await deliveryApi.accept(id);
      refetch();
    } catch (err) {
      console.error('Failed to accept delivery:', err);
    } finally {
      setAccepting(null);
    }
  };

  const handleReject = async (id: string) => {
    setRejecting(id);
    try {
      await deliveryApi.reject(id);
      refetch();
    } catch (err) {
      console.error('Failed to reject delivery:', err);
    } finally {
      setRejecting(null);
    }
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/2"></div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Delivery Requests</h1>
        <button
          onClick={refetch}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{error}</div>
      )}

      {deliveries.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No new delivery requests</p>
          <p className="text-gray-400 text-sm mt-1">New requests will appear here when assigned</p>
        </div>
      ) : (
        <div className="space-y-3">
          {deliveries.map((delivery) => (
            <RequestCard
              key={delivery.id}
              delivery={delivery}
              onAccept={handleAccept}
              onReject={handleReject}
              accepting={accepting === delivery.id}
              rejecting={rejecting === delivery.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function RequestCard({
  delivery,
  onAccept,
  onReject,
  accepting,
  rejecting,
}: {
  delivery: Delivery;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  accepting: boolean;
  rejecting: boolean;
}) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-sm text-gray-500">TD-{delivery.id.slice(0, 5).toUpperCase()}</p>
          <p className="font-semibold text-gray-900">{delivery.customer_name}</p>
        </div>
        <Badge className={STATUS_COLORS[delivery.status] || 'bg-gray-100 text-gray-800'}>
          {STATUS_LABELS[delivery.status] || delivery.status}
        </Badge>
      </div>

      <div className="space-y-2 mb-3">
        <div className="flex items-start gap-2">
          <span className="text-xs text-gray-400 mt-0.5">FROM</span>
          <span className="text-sm text-gray-700">{delivery.pickup_address || delivery.product_description}</span>
        </div>
        <div className="flex items-start gap-2">
          <span className="text-xs text-gray-400 mt-0.5">TO</span>
          <span className="text-sm text-gray-700">{delivery.delivery_address}</span>
        </div>
      </div>

      <div className="flex items-center justify-between mb-3">
        <span className="text-lg font-bold text-gray-900">{formatCurrency(delivery.delivery_cost)}</span>
        <span className="text-sm text-gray-400">{delivery.distance_km.toFixed(1)} km</span>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onAccept(delivery.id)}
          disabled={accepting || rejecting}
          className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {accepting ? 'Accepting...' : 'Accept'}
        </button>
        <button
          onClick={() => onReject(delivery.id)}
          disabled={accepting || rejecting}
          className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {rejecting ? 'Rejecting...' : 'Reject'}
        </button>
      </div>

      <p className="text-xs text-gray-400 mt-2">
        {formatRelativeTime(delivery.created_at)}
      </p>
    </div>
  );
}