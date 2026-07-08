import { useAuth } from '@/hooks';
import { formatCurrency } from '@/utils/format';
import { Link } from 'react-router-dom';

export function ProfilePage() {
  const { carrier } = useAuth();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <Link
          to="/profile/edit"
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          Edit
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <div className="text-center mb-4">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl font-bold text-primary-600">
              {carrier?.company_name?.charAt(0) || 'C'}
            </span>
          </div>
          <h2 className="text-lg font-semibold text-gray-900">{carrier?.company_name}</h2>
          <p className="text-sm text-gray-500">{carrier?.email}</p>
          <span className={`inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full ${
            carrier?.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {carrier?.is_active ? 'Active' : 'Inactive'}
          </span>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Phone</span>
            <span className="text-gray-900">{carrier?.phone}</span>
          </div>
          {carrier?.address && (
            <div className="flex justify-between">
              <span className="text-gray-500">Address</span>
              <span className="text-gray-900">{carrier.address}</span>
            </div>
          )}
          {carrier?.base_fee ? (
            <div className="flex justify-between">
              <span className="text-gray-500">Base Fee <span className="text-xs text-gray-400">(override)</span></span>
              <span className="text-gray-900">{formatCurrency(carrier.base_fee)}</span>
            </div>
          ) : (
            <div className="flex justify-between">
              <span className="text-gray-500">Pricing Model</span>
              <span className="text-gray-900">Zone-based</span>
            </div>
          )}
          {carrier?.price_per_km ? (
            <div className="flex justify-between">
              <span className="text-gray-500">Price/KM <span className="text-xs text-gray-400">(override)</span></span>
              <span className="text-gray-900">{formatCurrency(carrier.price_per_km)}</span>
            </div>
          ) : null}
          {carrier?.max_capacity && (
            <div className="flex justify-between">
              <span className="text-gray-500">Max Capacity</span>
              <span className="text-gray-900">{carrier.max_capacity}</span>
            </div>
          )}
        </div>
      </div>

      {carrier?.coverage_zones && carrier.coverage_zones.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
          <h3 className="font-semibold text-gray-900 mb-2">Coverage Zones</h3>
          <div className="flex flex-wrap gap-2">
            {carrier.coverage_zones.map((zone) => (
              <span key={zone} className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm">
                {zone}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3">Quick Links</h3>
        <div className="space-y-2">
          <Link to="/coverage" className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100">
            <span className="text-sm font-medium text-gray-900">Coverage Zones</span>
            <span className="text-xs text-gray-500 block">Manage your delivery areas</span>
          </Link>
          <Link to="/capacity" className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100">
            <span className="text-sm font-medium text-gray-900">Capacity</span>
            <span className="text-xs text-gray-500 block">Set your max active deliveries</span>
          </Link>
          <Link to="/pricing" className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100">
            <span className="text-sm font-medium text-gray-900">Pricing</span>
            <span className="text-xs text-gray-500 block">Configure your delivery rates</span>
          </Link>
          <Link to="/performance" className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100">
            <span className="text-sm font-medium text-gray-900">Performance</span>
            <span className="text-xs text-gray-500 block">View your delivery score</span>
          </Link>
          <Link to="/earnings" className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100">
            <span className="text-sm font-medium text-gray-900">Earnings</span>
            <span className="text-xs text-gray-500 block">Track revenue and payments</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export { EditProfilePage } from './EditProfilePage';