import { Bell, Check, CheckCheck } from 'lucide-react';
import { Card, Button, LoadingSpinner, EmptyState } from '@/components';
import { useNotifications } from '@/hooks';
import { formatRelativeTime } from '@/utils/format';
import type { NotificationType } from '@/types';
import { NOTIFICATION_TYPE_LABELS } from '@/types';
import { clsx } from 'clsx';

export function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  const getTypeColor = (type: NotificationType) => {
    switch (type) {
      case 'DELIVERY_ASSIGNED':
        return 'bg-primary-100 text-primary-600';
      case 'DELIVERY_UPDATED':
        return 'bg-warning-100 text-warning-600';
      case 'EXPENSE_APPROVED':
        return 'bg-success-100 text-success-600';
      case 'EXPENSE_REJECTED':
        return 'bg-danger-100 text-danger-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Notifications</h2>
          {unreadCount > 0 && (
            <p className="text-sm text-gray-500">{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" size="sm" onClick={markAllAsRead}>
            <CheckCheck className="w-4 h-4 mr-1" />
            Mark all read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-12 h-12" />}
          title="No Notifications"
          description="You don't have any notifications yet"
        />
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
            <Card
              key={notification.id}
              className={clsx(
                'transition-colors',
                notification.is_read ? 'bg-white' : 'bg-primary-50'
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={clsx(
                    'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
                    getTypeColor(notification.notification_type as NotificationType)
                  )}
                >
                  <Bell className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p
                        className={clsx(
                          'font-medium',
                          notification.is_read ? 'text-gray-700' : 'text-gray-900'
                        )}
                      >
                        {notification.title}
                      </p>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {notification.message}
                      </p>
                    </div>
                    {!notification.is_read && (
                      <button
                        onClick={() => markAsRead(notification.id)}
                        className="p-1.5 rounded-lg hover:bg-white transition-colors flex-shrink-0"
                        title="Mark as read"
                      >
                        <Check className="w-4 h-4 text-primary-600" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-gray-400">
                      {formatRelativeTime(notification.created_at)}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                      {NOTIFICATION_TYPE_LABELS[notification.notification_type as NotificationType] ||
                        notification.notification_type}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}