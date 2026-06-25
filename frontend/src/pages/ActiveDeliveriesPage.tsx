import { useActiveDeliveries } from '@/hooks';
import { formatCurrency } from '@/utils/format';
import { STATUS_COLORS, STATUS_LABELS } from '@/types';
import { Badge } from '@/components';
import { Link } from 'react-router-dom';

export function ActiveDeliveriesPage() {
  const { deliveries, isLoading, error, refetch } = useActiveDeliveries();

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/2"></div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Active Deliveries</h1>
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
          <p className="text-gray-500 text-lg">No active deliveries</p>
          <p className="text-gray-400 text-sm mt-1">Accept delivery requests to see them here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {deliveries.map((delivery) => (
            <Link
              key={delivery.id}
              to={`/deliveries/${delivery.id}`}
              className="block bg-white rounded-lg shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm text-gray-500">TD-{delivery.id.slice(0, 5).toUpperCase()}</p>
                  <p className="font-semibold text-gray-900">{delivery.customer_name}</p>
                </div>
                <Badge className={STATUS_COLORS[delivery.status] || 'bg-gray-100 text-gray-800'}>
                  {STATUS_LABELS[delivery.status] || delivery.status}
                </Badge>
              </div>

              <div className="space-y-1 text-sm text-gray-600">
                <p><span className="text-gray-400">To:</span> {delivery.delivery_address}</p>
                <p><span className="text-gray-400">Cost:</span> {formatCurrency(delivery.delivery_cost)}</p>
                {delivery.assigned_to && (
                  <p><span className="text-gray-400">Assigned to:</span> {delivery.assigned_to}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}