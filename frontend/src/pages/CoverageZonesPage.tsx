import { useState } from 'react';
import { useAuth } from '@/hooks';
import { settingsApi } from '@/utils/api';

export function CoverageZonesPage() {
  const { carrier, refreshProfile } = useAuth();
  const [zones, setZones] = useState<string[]>(carrier?.coverage_zones || []);
  const [newZone, setNewZone] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const addZone = () => {
    const trimmed = newZone.trim();
    if (trimmed && !zones.includes(trimmed)) {
      setZones([...zones, trimmed]);
      setNewZone('');
    }
  };

  const removeZone = (zone: string) => {
    setZones(zones.filter((z) => z !== zone));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsApi.updateCoverage(zones);
      refreshProfile();
      setMessage({ type: 'success', text: 'Coverage zones updated successfully' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update coverage zones' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Coverage Zones</h1>
      <p className="text-sm text-gray-500">Define the areas where your delivery service operates.</p>

      {message && (
        <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3">Your Zones</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {zones.map((zone) => (
            <span
              key={zone}
              className="inline-flex items-center gap-1 bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm"
            >
              {zone}
              <button
                onClick={() => removeZone(zone)}
                className="text-primary-400 hover:text-primary-600"
              >
                &times;
              </button>
            </span>
          ))}
          {zones.length === 0 && (
            <p className="text-sm text-gray-400">No zones defined yet</p>
          )}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newZone}
            onChange={(e) => setNewZone(e.target.value)}
            placeholder="Add a zone (e.g., Bastos)"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
            onKeyDown={(e) => e.key === 'Enter' && addZone()}
          />
          <button
            onClick={addZone}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700"
          >
            Add
          </button>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save Coverage Zones'}
      </button>
    </div>
  );
}