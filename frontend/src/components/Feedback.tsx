import { AlertCircle, CheckCircle, Info, XCircle } from 'lucide-react';
import { clsx } from 'clsx';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      {icon && <div className="text-gray-300 mb-4">{icon}</div>}
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
      {description && (
        <p className="text-gray-500 text-sm max-w-sm mb-4">{description}</p>
      )}
      {action}
    </div>
  );
}

interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
}

const alertStyles = {
  success: {
    container: 'bg-success-50 border-success-200',
    icon: 'text-success-600',
    title: 'text-success-800',
    message: 'text-success-700',
  },
  error: {
    container: 'bg-danger-50 border-danger-200',
    icon: 'text-danger-600',
    title: 'text-danger-800',
    message: 'text-danger-700',
  },
  warning: {
    container: 'bg-warning-50 border-warning-200',
    icon: 'text-warning-600',
    title: 'text-warning-800',
    message: 'text-warning-700',
  },
  info: {
    container: 'bg-primary-50 border-primary-200',
    icon: 'text-primary-600',
    title: 'text-primary-800',
    message: 'text-primary-700',
  },
};

const alertIcons = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertCircle,
  info: Info,
};

export function Alert({ type, title, message }: AlertProps) {
  const Icon = alertIcons[type];
  const styles = alertStyles[type];

  return (
    <div
      className={clsx(
        'flex items-start gap-3 p-4 rounded-xl border',
        styles.container
      )}
    >
      <Icon className={clsx('w-5 h-5 mt-0.5 flex-shrink-0', styles.icon)} />
      <div>
        <p className={clsx('font-semibold', styles.title)}>{title}</p>
        {message && <p className={clsx('text-sm mt-1', styles.message)}>{message}</p>}
      </div>
    </div>
  );
}