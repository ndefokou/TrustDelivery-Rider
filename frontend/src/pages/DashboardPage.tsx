import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, CheckCircle, XCircle, Wallet, ArrowRight, Bell } from 'lucide-react';
import { Card, LoadingSpinner } from '@/components';
import { dashboardApi } from '@/utils/api';
import { formatCurrency } from '@/utils/format';
import type { DashboardStats } from '@/types';

const quickActions = [
  { to: '/deliveries', icon: Package, label: 'View Deliveries', color: 'bg-primary-100 text-primary-600' },
  { to: '/expenses/new', icon: Truck, label: 'Submit Expense', color: 'bg-warning-100 text-warning-600' },
  { to: '/history', icon: CheckCircle, label: 'History', color: 'bg-success-100 text-success-600' },
];

const ArrowRightIcon = ArrowRight;

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardApi.getStats();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const deliveryStats = [
    { icon: Package, label: 'Assigned', value: stats?.deliveries.assigned_today || 0, color: 'bg-blue-50 text-blue-600' },
    { icon: Truck, label: 'In Transit', value: stats?.deliveries.in_transit || 0, color: 'bg-orange-50 text-orange-600' },
    { icon: CheckCircle, label: 'Completed', value: stats?.deliveries.completed_today || 0, color: 'bg-green-50 text-green-600' },
    { icon: XCircle, label: 'Failed', value: stats?.deliveries.failed_today || 0, color: 'bg-red-50 text-red-600' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Dashboard</h2>
        {stats && stats.unread_notifications > 0 && (
          <Link
            to="/notifications"
            className="flex items-center gap-2 text-primary-600 hover:text-primary-700"
          >
            <Bell className="w-5 h-5" />
            <span className="text-sm font-medium">{stats.unread_notifications}</span>
          </Link>
        )}
      </div>

      <Card className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-primary-100 text-sm">Today's Earnings</p>
            <p className="text-3xl font-bold mt-1">
              {formatCurrency(stats?.deliveries.today_earnings || 0)}
            </p>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <Wallet className="w-6 h-6" />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        {deliveryStats.map((stat) => (
          <Card key={stat.label} className="flex items-center gap-3 p-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500">{stat.label}</p>
            </div>
          </Card>
        ))}
      </div>

      <Card padding="none">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Quick Actions</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {quickActions.map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className="flex items-center justify-between p-4 hover:bg-gray-50 active:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.color}`}>
                  <action.icon className="w-5 h-5" />
                </div>
                <span className="font-medium text-gray-900">{action.label}</span>
              </div>
              <ArrowRightIcon className="w-5 h-5 text-gray-400" />
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}