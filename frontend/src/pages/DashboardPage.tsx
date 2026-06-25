import { useAuth, useDeliverySummary } from '@/hooks';
import { formatCurrency } from '@/utils/format';

export function DashboardPage() {
  const { carrier } = useAuth();
  const { summary, isLoading, error, refetch } = useDeliverySummary();

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/2"></div>
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'New Requests', value: summary?.new_requests ?? 0, color: 'bg-yellow-500' },
    { label: 'Accepted', value: summary?.accepted ?? 0, color: 'bg-blue-500' },
    { label: 'In Transit', value: summary?.in_transit ?? 0, color: 'bg-orange-500' },
    { label: 'Delivered Today', value: summary?.delivered_today ?? 0, color: 'bg-green-500' },
    { label: 'Failed Today', value: summary?.failed_today ?? 0, color: 'bg-red-500' },
    { label: 'Revenue Today', value: formatCurrency(summary?.revenue_today ?? 0), color: 'bg-purple-500', isCurrency: true },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome, {carrier?.company_name || 'Carrier'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Dashboard</p>
        </div>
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

      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-1">
              <div className={`w-2 h-2 rounded-full ${stat.color}`}></div>
              <span className="text-xs text-gray-500">{stat.label}</span>
            </div>
            <p className="text-xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-2">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3">
          <a
            href="/requests"
            className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg text-yellow-800 hover:bg-yellow-100"
          >
            <span className="text-sm font-medium">View Requests</span>
          </a>
          <a
            href="/deliveries/active"
            className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg text-blue-800 hover:bg-blue-100"
          >
            <span className="text-sm font-medium">Active Deliveries</span>
          </a>
          <a
            href="/performance"
            className="flex items-center gap-2 p-3 bg-purple-50 rounded-lg text-purple-800 hover:bg-purple-100"
          >
            <span className="text-sm font-medium">Performance</span>
          </a>
          <a
            href="/earnings"
            className="flex items-center gap-2 p-3 bg-green-50 rounded-lg text-green-800 hover:bg-green-100"
          >
            <span className="text-sm font-medium">Earnings</span>
          </a>
        </div>
      </div>
    </div>
  );
}