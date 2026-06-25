import { useStats } from '@/hooks';

export function PerformancePage() {
  const { stats, isLoading, error, refetch } = useStats();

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
        <h1 className="text-2xl font-bold text-gray-900">Performance</h1>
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

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3">Success Rate</h3>
        <div className="flex items-end gap-2 mb-2">
          <span className="text-4xl font-bold text-gray-900">{stats?.success_rate.toFixed(1) || '0'}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="h-3 rounded-full bg-green-500"
            style={{ width: `${Math.min(stats?.success_rate || 0, 100)}%` }}
          ></div>
        </div>
        <p className="text-xs text-gray-500 mt-1">Higher score = more deliveries assigned</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
          <p className="text-sm text-gray-500">Total Deliveries</p>
          <p className="text-2xl font-bold text-gray-900">{stats?.total_deliveries || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
          <p className="text-sm text-gray-500">Completed</p>
          <p className="text-2xl font-bold text-green-600">{stats?.completed_deliveries || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
          <p className="text-sm text-gray-500">Failed</p>
          <p className="text-2xl font-bold text-red-600">{stats?.failed_deliveries || 0}</p>
          <p className="text-xs text-gray-400">{stats?.failed_deliveries_percentage.toFixed(1) || '0'}% failure rate</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
          <p className="text-sm text-gray-500">Avg. Delivery Time</p>
          <p className="text-2xl font-bold text-gray-900">
            {stats?.average_delivery_time_minutes ? Math.round(stats.average_delivery_time_minutes) : '-'}m
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3">How Scoring Works</h3>
        <div className="text-sm text-gray-600 space-y-2">
          <p>Your performance score determines how many deliveries TrustDelivery assigns to you.</p>
          <div className="bg-primary-50 rounded-lg p-3 mt-2">
            <p className="text-primary-700 font-medium">Higher score = More deliveries assigned</p>
          </div>
          <p>The auto-selection engine favors carriers with higher success rates and faster delivery times.</p>
        </div>
      </div>
    </div>
  );
}