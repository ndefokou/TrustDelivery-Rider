import { useState } from 'react';
import { useAuth } from '@/hooks';
import { settingsApi } from '@/utils/api';
import { formatCurrency } from '@/utils/format';

export function PricingPage() {
  const { carrier, refreshProfile } = useAuth();
  const [baseFee, setBaseFee] = useState<number>(carrier?.base_fee || 1500);
  const [pricePerKm, setPricePerKm] = useState<number>(carrier?.price_per_km || 200);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsApi.updatePricing({ base_fee: baseFee, price_per_km: pricePerKm });
      refreshProfile();
      setMessage({ type: 'success', text: 'Pricing updated successfully' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update pricing' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Pricing Configuration</h1>
      <p className="text-sm text-gray-500">Set your delivery pricing rates.</p>

      {message && (
        <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 space-y-4">
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">Base Fee (FCFA)</label>
          <input
            type="number"
            value={baseFee}
            onChange={(e) => setBaseFee(parseInt(e.target.value) || 0)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            min={0}
          />
          <p className="text-xs text-gray-400 mt-1">Minimum fee for any delivery</p>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">Price Per KM (FCFA)</label>
          <input
            type="number"
            value={pricePerKm}
            onChange={(e) => setPricePerKm(parseInt(e.target.value) || 0)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            min={0}
          />
          <p className="text-xs text-gray-400 mt-1">Additional charge per kilometer</p>
        </div>

        <div className="bg-gray-50 rounded-lg p-3">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Example Pricing</h4>
          <p className="text-sm text-gray-600">
            8 km delivery: {formatCurrency(baseFee + pricePerKm * 8)}
          </p>
          <p className="text-sm text-gray-600">
            3 km delivery: {formatCurrency(baseFee + pricePerKm * 3)}
          </p>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save Pricing'}
      </button>
    </div>
  );
}