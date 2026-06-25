import { NavLink } from 'react-router-dom';
import { Home, Inbox, Truck, BarChart3, User } from 'lucide-react';
import { clsx } from 'clsx';

const navItems = [
  { to: '/', icon: Home, label: 'Dashboard' },
  { to: '/requests', icon: Inbox, label: 'Requests' },
  { to: '/deliveries/active', icon: Truck, label: 'Deliveries' },
  { to: '/performance', icon: BarChart3, label: 'Performance' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 safe-bottom">
      <div className="flex justify-around items-center py-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              clsx(
                'flex flex-col items-center py-1 px-3 rounded-lg transition-colors min-h-[44px] justify-center',
                isActive
                  ? 'text-primary-600'
                  : 'text-gray-500 hover:text-gray-700 active:text-gray-900'
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={clsx('w-6 h-6', isActive && 'stroke-[2.5px]')}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span className={clsx('text-xs mt-0.5 font-medium', isActive && 'font-semibold')}>
                  {item.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}