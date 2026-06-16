import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Moon, Bell, Globe, Shield } from 'lucide-react';
import { Card } from '@/components';
import { clsx } from 'clsx';

export function SettingsPage() {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);

  const settingsItems = [
    {
      icon: Moon,
      label: 'Dark Mode',
      description: 'Enable dark theme',
      toggle: true,
      checked: darkMode,
      onChange: () => setDarkMode(!darkMode),
    },
    {
      icon: Bell,
      label: 'Notifications',
      description: 'Receive push notifications',
      toggle: true,
      checked: notifications,
      onChange: () => setNotifications(!notifications),
    },
    {
      icon: Globe,
      label: 'Language',
      description: 'English',
      toggle: false,
      onClick: () => {},
    },
    {
      icon: Shield,
      label: 'Privacy',
      description: 'Manage your data',
      toggle: false,
      onClick: () => {},
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold text-gray-900">Settings</h2>
      </div>

      <Card padding="none">
        <div className="divide-y divide-gray-100">
          {settingsItems.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{item.label}</p>
                  <p className="text-sm text-gray-500">{item.description}</p>
                </div>
              </div>
              {item.toggle ? (
                <button
                  onClick={item.onChange}
                  className={clsx(
                    'relative w-12 h-7 rounded-full transition-colors',
                    item.checked ? 'bg-primary-600' : 'bg-gray-200'
                  )}
                >
                  <div
                    className={clsx(
                      'absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform',
                      item.checked ? 'translate-x-6' : 'translate-x-1'
                    )}
                  />
                </button>
              ) : (
                <button
                  onClick={item.onClick}
                  className="text-primary-600 font-medium"
                >
                  Change
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card padding="none">
        <div className="divide-y divide-gray-100">
          <button
            className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 active:bg-gray-100 transition-colors"
            onClick={() => navigate('/profile/edit')}
          >
            <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </div>
            <span className="font-medium text-gray-900">Edit Profile</span>
          </button>
          <button
            className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 active:bg-gray-100 transition-colors"
            onClick={() => navigate('/profile/password')}
          >
            <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <span className="font-medium text-gray-900">Change Password</span>
          </button>
        </div>
      </Card>

      <p className="text-center text-sm text-gray-400">
        TrustDelivery Rider v0.1.0
      </p>
    </div>
  );
}
