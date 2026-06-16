import { useState, useEffect } from 'react';
import { User, Bike, Phone, CreditCard, AlertTriangle, ChevronRight, TrendingUp } from 'lucide-react';
import { Card, Badge } from '@/components';
import { useAuth } from '@/hooks';
import { dashboardApi } from '@/utils/api';
import { formatCurrency } from '@/utils/format';
import type { RiderStats } from '@/types';
import { useNavigate } from 'react-router-dom';

export function ProfilePage() {
  const { rider } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<RiderStats | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardApi.getRiderStats();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };
    fetchStats();
  }, []);

  const menuItems = [
    { icon: User, label: 'Edit Profile', to: '/profile/edit' },
    { icon: CreditCard, label: 'Change Password', to: '/profile/password' },
    { icon: Bike, label: 'Motorbike Info', to: '/profile/motorbike' },
    { icon: AlertTriangle, label: 'Emergency Contact', to: '/profile/emergency' },
    { icon: TrendingUp, label: 'Statistics', to: '/profile/stats' },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-900">Profile</h2>

      <Card className="text-center">
        <div className="flex justify-center mb-4">
          {rider?.profile_photo_url ? (
            <img
              src={rider.profile_photo_url}
              alt={rider.full_name}
              className="w-20 h-20 rounded-full border-4 border-primary-100"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center border-4 border-primary-50">
              <User className="w-10 h-10 text-primary-600" />
            </div>
          )}
        </div>
        <h3 className="text-lg font-semibold text-gray-900">{rider?.full_name}</h3>
        <p className="text-gray-500">{rider?.phone}</p>
        <div className="mt-3">
          <Badge variant={rider?.is_verified ? 'success' : 'warning'}>
            {rider?.is_verified ? 'Verified' : 'Not Verified'}
          </Badge>
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold text-gray-900 mb-4">Personal Information</h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
              <Phone className="w-4 h-4 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Phone</p>
              <p className="font-medium">{rider?.phone}</p>
            </div>
          </div>
          {rider?.email && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{rider.email}</p>
              </div>
            </div>
          )}
          {rider?.national_id && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">ID Number</p>
                <p className="font-medium">{rider.national_id}</p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {rider?.motorbike_brand && (
        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Motorbike Information</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-warning-50 rounded-lg flex items-center justify-center">
                <Bike className="w-4 h-4 text-warning-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Brand & Model</p>
                <p className="font-medium">
                  {rider.motorbike_brand} {rider.motorbike_model}
                </p>
              </div>
            </div>
            {rider.motorbike_plate && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-warning-50 rounded-lg flex items-center justify-center">
                  <Bike className="w-4 h-4 text-warning-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Plate Number</p>
                  <p className="font-medium">{rider.motorbike_plate}</p>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      <Card>
        <h3 className="font-semibold text-gray-900 mb-4">Statistics</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-primary-50 rounded-xl">
            <p className="text-2xl font-bold text-primary-600">{stats?.total_deliveries || 0}</p>
            <p className="text-sm text-gray-600">Total Deliveries</p>
          </div>
          <div className="text-center p-3 bg-success-50 rounded-xl">
            <p className="text-2xl font-bold text-success-600">{stats?.success_rate?.toFixed(0) || 0}%</p>
            <p className="text-sm text-gray-600">Success Rate</p>
          </div>
          <div className="text-center p-3 bg-warning-50 rounded-xl">
            <p className="text-2xl font-bold text-warning-600">{formatCurrency(stats?.monthly_earnings || 0)}</p>
            <p className="text-sm text-gray-600">Monthly Earnings</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <p className="text-2xl font-bold text-gray-700">{stats?.average_deliveries_per_day?.toFixed(1) || 0}</p>
            <p className="text-sm text-gray-600">Avg. per Day</p>
          </div>
        </div>
      </Card>

      <Card padding="none">
        <div className="divide-y divide-gray-100">
          {menuItems.map((item) => (
            <button
              key={item.to}
              onClick={() => navigate(item.to)}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 active:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                  <item.icon className="w-4 h-4 text-gray-600" />
                </div>
                <span className="font-medium text-gray-900">{item.label}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function StatsPage() {
  const [stats, setStats] = useState<RiderStats | null>(null);
  
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardApi.getRiderStats();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };
    fetchStats();
  }, []);

  const successRate = stats?.success_rate || 0;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-900">Statistics</h2>

      <Card className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <p className="text-primary-100 text-sm">Total Earnings</p>
        <p className="text-3xl font-bold mt-1">{formatCurrency(stats?.total_earnings || 0)}</p>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <p className="text-sm text-gray-500">Total Deliveries</p>
          <p className="text-2xl font-bold text-gray-900">{stats?.total_deliveries || 0}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Completed</p>
          <p className="text-2xl font-bold text-success-600">{stats?.completed_deliveries || 0}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Failed</p>
          <p className="text-2xl font-bold text-danger-600">{stats?.failed_deliveries || 0}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Avg. per Day</p>
          <p className="text-2xl font-bold text-gray-900">
            {stats?.average_deliveries_per_day?.toFixed(1) || 0}
          </p>
        </Card>
      </div>

      <Card>
        <h3 className="font-semibold text-gray-900 mb-4">Success Rate</h3>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Progress</span>
            <span className="font-medium">{successRate.toFixed(0)}%</span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-success-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(successRate, 100)}%` }}
            />
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold text-gray-900 mb-4">Monthly Earnings</h3>
        <p className="text-3xl font-bold text-primary-600">
          {formatCurrency(stats?.monthly_earnings || 0)}
        </p>
        <p className="text-sm text-gray-500 mt-1">Last 30 days</p>
      </Card>
    </div>
  );
}