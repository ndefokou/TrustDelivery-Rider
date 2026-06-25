import { useState, useEffect } from 'react';
import { settingsApi } from '@/utils/api';

export function CapacityPage() {
  const [maxCapacity, setMaxCapacity] = useState<number>(200);
  const [activeDeliveries, setActiveDeliveries] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const fetchCapacity = async () => {
      try {
        const data = await settingsApi.getCapacity();
        setMaxCapacity(data.max_capacity || 200);
        setActiveDeliveries(data.active_deliveries);
      } catch (err) {
        console.error('Failed to fetch capacity:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCapacity();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsApi.updateCapacity(maxCapacity);
      setMessage({ type: 'success', text: 'Capacity updated successfully' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update capacity' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="animate-pulse h-48 bg-gray-200 rounded-lg"></div>;
  }

  const remaining = maxCapacity - activeDeliveries;
  const percentage = maxCapacity > 0 ? (activeDeliveries / maxCapacity) * 100 : 0;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Capacity Management</h1>

      {message && (
        <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3">Current Capacity</h3>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{activeDeliveries}</p>
            <p className="text-sm text-gray-500">Active</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{maxCapacity}</p>
            <p className="text-sm text-gray-500">Maximum</p>
          </div>
          <div className="text-center">
            <p className={`text-2xl font-bold ${remaining > 0 ? 'text-green-600' : 'text-red-600'}`}>{remaining}</p>
            <p className="text-sm text-gray-500">Available</p>
          </div>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
          <div
            className={`h-4 rounded-full ${percentage >= 90 ? 'bg-red-500' : percentage >= 70 ? 'bg-yellow-500' : 'bg-green-500'}`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          ></div>
        </div>
        <p className="text-xs text-gray-500">{percentage.toFixed(0)}% capacity used</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3">Set Maximum Capacity</h3>
        <p className="text-sm text-gray-500 mb-3">
          When capacity is reached, your company will be excluded from new delivery selection until capacity decreases.
        </p>
        <input
          type="number"
          value={maxCapacity}
          onChange={(e) => setMaxCapacity(parseInt(e.target.value) || 0)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
          min={1}
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save Capacity'}
      </button>
    </div>
  );
}