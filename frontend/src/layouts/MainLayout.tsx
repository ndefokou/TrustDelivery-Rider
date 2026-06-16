import { Outlet } from 'react-router-dom';
import { BottomNav } from '@/components/Layout';

export function MainLayout() {
  return (
    <div className="min-h-screen bg-gray-50 pb-20 safe-top">
      <main className="px-4 py-4">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}

export function AppLayout() {
  return <MainLayout />;
}