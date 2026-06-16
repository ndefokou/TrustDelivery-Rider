import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Phone, MapPin } from 'lucide-react';
import { Card, Badge, LoadingSpinner, EmptyState } from '@/components';
import { useDeliveries } from '@/hooks';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { STATUS_LABELS, type DeliveryStatus } from '@/types';
import { clsx } from 'clsx';

const tabs = [
  { key: 'assigned', label: 'Assigned', status: 'assigned' },
  { key: 'in-transit', label: 'In Transit', status: 'in-transit' },
  { key: 'delivered', label: 'Delivered', status: 'delivered' },
  { key: 'failed', label: 'Failed', status: 'failed' },
] as const;

export function DeliveriesPage() {
  const [activeTab, setActiveTab] = useState(0);
  const { deliveries, isLoading, error, refetch } = useDeliveries(tabs[activeTab].status);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-900">Deliveries</h2>

      <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
        {tabs.map((tab, index) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(index)}
            className={clsx(
              'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors',
              activeTab === index
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner size="md" />
        </div>
      ) : error ? (
        <Card>
          <div className="text-center py-4 text-danger-600">
            <p>Error: {error}</p>
            <button
              onClick={refetch}
              className="mt-2 text-primary-600 hover:text-primary-700"
            >
              Retry
            </button>
          </div>
        </Card>
      ) : deliveries.length === 0 ? (
        <EmptyState
          icon={<Package className="w-12 h-12" />}
          title="No Deliveries"
          description={`You have no ${tabs[activeTab].label.toLowerCase()} deliveries`}
        />
      ) : (
        <div className="space-y-3">
          {deliveries.map((delivery) => (
            <Link key={delivery.id} to={`/deliveries/${delivery.id}`}>
              <Card className="hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-sm text-gray-500">
                      ID: {delivery.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="font-semibold text-gray-900 mt-0.5">
                      {delivery.customer_name}
                    </p>
                  </div>
                  <Badge
                    variant={
                      delivery.status === 'assigned' ? 'primary' :
                      delivery.status === 'in_transit' ? 'warning' :
                      delivery.status === 'delivered' ? 'success' : 'danger'
                    }
                  >
                    {STATUS_LABELS[delivery.status as DeliveryStatus]}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span>{delivery.customer_phone}</span>
                  </div>
                  <div className="flex items-start gap-2 text-gray-600">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span className="line-clamp-1">{delivery.delivery_address}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                  <div>
                    <p className="text-xs text-gray-500">Delivery Fee</p>
                    <p className="font-semibold text-primary-600">
                      {formatCurrency(delivery.delivery_cost)}
                    </p>
                  </div>
                  {delivery.assigned_at && (
                    <p className="text-xs text-gray-400">
                      {formatDateTime(delivery.assigned_at)}
                    </p>
                  )}
                </div>

                {delivery.status === 'assigned' && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <button className="w-full py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">
                      Start Delivery
                    </button>
                  </div>
                )}
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}