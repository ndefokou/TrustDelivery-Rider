import { useState } from 'react';
import { useAuth } from '@/hooks';

export function SettingsPage() {
  const { logout } = useAuth();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleChangePassword = async () => {
    if (passwords.new !== passwords.confirm) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }
    try {
      const { authApi } = await import('@/utils/api');
      await authApi.changePassword({
        current_password: passwords.current,
        new_password: passwords.new,
      });
      setMessage({ type: 'success', text: 'Password changed successfully' });
      setPasswords({ current: '', new: '', confirm: '' });
      setShowPasswordForm(false);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to change password' });
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      {message && (
        <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3">Account</h3>
        <div className="space-y-3">
          <button
            onClick={() => setShowPasswordForm(!showPasswordForm)}
            className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 text-sm font-medium text-gray-900"
          >
            Change Password
          </button>

          {showPasswordForm && (
            <div className="space-y-3 p-3 bg-gray-50 rounded-lg">
              <input
                type="password"
                placeholder="Current password"
                value={passwords.current}
                onChange={(e) => setPasswords(prev => ({ ...prev, current: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="password"
                placeholder="New password"
                value={passwords.new}
                onChange={(e) => setPasswords(prev => ({ ...prev, new: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="password"
                placeholder="Confirm new password"
                value={passwords.confirm}
                onChange={(e) => setPasswords(prev => ({ ...prev, confirm: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
              <button
                onClick={handleChangePassword}
                className="w-full bg-primary-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-primary-700"
              >
                Update Password
              </button>
            </div>
          )}

          <button
            onClick={logout}
            className="w-full text-left p-3 bg-red-50 rounded-lg hover:bg-red-100 text-sm font-medium text-red-700"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}