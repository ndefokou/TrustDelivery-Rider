import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks';
import { settingsApi } from '@/utils/api';

type ZoneInfo = { zone: number; price_fcfa: number; neighborhoods: string[] };

export function PricingPage() {
  const { carrier, refreshProfile } = useAuth();
  const [baseFee, setBaseFee] = useState<number>(carrier?.base_fee || 0);
  const [pricePerKm, setPricePerKm] = useState<number>(carrier?.price_per_km || 0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [zones, setZones] = useState<ZoneInfo[]>([]);
  const [zonesError, setZonesError] = useState(false);

  useEffect(() => {
    settingsApi
      .getZones()
      .then((z) => {
        setZones(z);
        setZonesError(false);
      })
      .catch(() => setZonesError(true));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsApi.updatePricing({ base_fee: baseFee, price_per_km: pricePerKm });
      refreshProfile();
      setMessage({ type: 'success', text: 'Pricing overrides updated successfully' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update pricing overrides' });
    } finally {
      setSaving(false);
    }
  };

  const sortedZones = zones.slice().sort((a, b) => a.zone - b.zone);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Pricing Configuration</h1>

      {/* Zone pricing — primary */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 space-y-3">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Yaoundé Zone-Based Pricing</h2>
          <p className="text-sm text-gray-500">
            Delivery price is set by the destination neighborhood's zone. This is the reference applied to
            merchants; your deliveries are priced using these rates.
          </p>
        </div>

        {zonesError && (
          <p className="text-sm text-red-600">
            Could not load zone pricing from the server. Showing last known values below.
          </p>
        )}

        {sortedZones.length > 0 ? (
          <div className="space-y-3">
            {sortedZones.map((z) => (
              <div key={z.zone} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">Zone {z.zone}</span>
                  <span className="px-2.5 py-0.5 text-sm font-semibold bg-primary-100 text-primary-800 rounded-full">
                    {Number(z.price_fcfa).toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(z.neighborhoods || []).map((nh, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 text-xs bg-white text-gray-600 rounded border border-gray-200"
                    >
                      {nh}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          !zonesError && (
            <p className="text-sm text-gray-400">No zone pricing configured.</p>
          )
        )}
      </div>

      {/* Optional carrier earnings overrides — secondary */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Earnings Overrides</h2>
          <p className="text-sm text-gray-500">
            Optional custom base fee and per-kilometer rate for your earnings calculation. Leave at 0 to
            use the platform zone pricing.
          </p>
        </div>

        {message && (
          <div
            className={`p-3 rounded-lg text-sm ${
              message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}
          >
            {message.text}
          </div>
        )}

        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">Base Fee (FCFA)</label>
          <input
            type="number"
            value={baseFee}
            onChange={(e) => setBaseFee(parseInt(e.target.value) || 0)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            min={0}
          />
          <p className="text-xs text-gray-400 mt-1">Optional override — leave at 0 for zone pricing</p>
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
          <p className="text-xs text-gray-400 mt-1">Optional override — leave at 0 for zone pricing</p>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save Earnings Overrides'}
      </button>
    </div>
  );
}