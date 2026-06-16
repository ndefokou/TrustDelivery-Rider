import { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, Search } from 'lucide-react';
import { Card, LoadingSpinner, EmptyState, Input } from '@/components';
import { deliveryApi } from '@/utils/api';
import { formatCurrency, formatDate, formatRelativeTime } from '@/utils/format';
import type { Delivery } from '@/types';
import { clsx } from 'clsx';

const filters = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
] as const;

export function HistoryPage() {
  const [activeFilter, setActiveFilter] = useState<'today' | 'week' | 'month'>('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await deliveryApi.getHistory(activeFilter);
        setDeliveries(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch history');
      } finally {
        setIsLoading(false);
      }
    };
    if (!searchQuery) {
      fetchHistory();
    }
  }, [activeFilter, searchQuery]);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.length >= 2) {
      setIsLoading(true);
      try {
        const data = await deliveryApi.search(query);
        setDeliveries(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Search failed');
      } finally {
        setIsLoading(false);
      }
    } else if (query.length === 0) {
      const fetchHistory = async () => {
        try {
          const data = await deliveryApi.getHistory(activeFilter);
          setDeliveries(data);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to fetch history');
        }
      };
      fetchHistory();
    }
  };

  const handleFilterChange = (filter: typeof activeFilter) => {
    setActiveFilter(filter);
    setSearchQuery('');
    const fetchHistory = async () => {
      setIsLoading(true);
      try {
        const data = await deliveryApi.getHistory(filter);
        setDeliveries(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch history');
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-900">History</h2>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          type="text"
          placeholder="Search by name or ID..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
        {filters.map((filter) => (
          <button
            key={filter.key}
            onClick={() => handleFilterChange(filter.key as typeof activeFilter)}
            className={clsx(
              'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors',
              activeFilter === filter.key && !searchQuery
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            )}
          >
            {filter.label}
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
          </div>
        </Card>
      ) : deliveries.length === 0 ? (
        <EmptyState
          icon={<Clock className="w-12 h-12" />}
          title="No Deliveries"
          description="No deliveries found for this period"
        />
      ) : (
        <div className="space-y-3">
          {deliveries.map((delivery) => (
            <Card key={delivery.id} className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm text-gray-500">
                    {formatDate(delivery.delivered_at || delivery.created_at)}
                  </p>
                  <p className="font-semibold text-gray-900">
                    {delivery.customer_name}
                  </p>
                </div>
                <span
                  className={clsx(
                    'px-2 py-1 rounded-full text-xs font-medium',
                    delivery.status === 'delivered'
                      ? 'bg-success-100 text-success-800'
                      : 'bg-danger-100 text-danger-800'
                  )}
                >
                  <div className="flex items-center gap-1">
                    {delivery.status === 'delivered' ? (
                      <CheckCircle className="w-3 h-3" />
                    ) : (
                      <XCircle className="w-3 h-3" />
                    )}
                    {delivery.status === 'delivered' ? 'Completed' : 'Failed'}
                  </div>
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                  {formatRelativeTime(delivery.delivered_at || delivery.created_at)}
                </p>
                <p className="font-semibold text-primary-600">
                  {formatCurrency(delivery.delivery_cost)}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}