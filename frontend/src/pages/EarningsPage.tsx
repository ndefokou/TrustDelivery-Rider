import { useState, useEffect } from 'react';
import { earningsApi } from '@/utils/api';
import { formatCurrency } from '@/utils/format';
import type { Earnings } from '@/types';

export function EarningsPage() {
  const [earnings, setEarnings] = useState<Earnings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEarnings = async () => {
      try {
        const data = await earningsApi.get();
        setEarnings(data);
      } catch (err) {
        setError('Failed to fetch earnings');
      } finally {
        setLoading(false);
      }
    };
    fetchEarnings();
  }, []);

  if (loading) {
    return <div className="animate-pulse h-48 bg-gray-200 rounded-lg"></div>;
  }

  if (error) {
    return <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{error}</div>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Earnings & Payments</h1>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3">Earnings Summary</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
            <p className="text-xl font-bold text-gray-900">{formatCurrency(earnings?.revenue_earned || 0)}</p>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <p className="text-sm text-gray-500 mb-1">Deliveries</p>
            <p className="text-xl font-bold text-gray-900">{earnings?.deliveries_completed || 0}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3">Payment Status</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-yellow-800">Pending</p>
              <p className="text-xs text-yellow-600">Awaiting payment</p>
            </div>
            <p className="text-lg font-bold text-yellow-800">{formatCurrency(earnings?.pending_payments || 0)}</p>
          </div>
          <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-green-800">Paid</p>
              <p className="text-xs text-green-600">Already received</p>
            </div>
            <p className="text-lg font-bold text-green-800">{formatCurrency(earnings?.paid_amount || 0)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}