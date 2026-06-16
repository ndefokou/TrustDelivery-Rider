import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from '@/hooks';
import { AppLayout } from '@/layouts';
import {
  DashboardPage,
  DeliveriesPage,
  DeliveryDetailPage,
  HistoryPage,
  ExpensesPage,
  NewExpensePage,
  NotificationsPage,
  ProfilePage,
  StatsPage,
  SettingsPage,
  EditProfilePage,
} from '@/pages';
import { LoginPage, RegisterPage, VerifyOTPPage, MarkFailedPage } from '@/pages/Auth';
import { ReactNode } from 'react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

function AuthGuard({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    element: (
      <AuthGuard>
        <AppLayout />
      </AuthGuard>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'deliveries', element: <DeliveriesPage /> },
      { path: 'deliveries/:id', element: <DeliveryDetailPage /> },
      { path: 'deliveries/:id/verify', element: <VerifyOTPPage /> },
      { path: 'deliveries/:id/fail', element: <MarkFailedPage /> },
      { path: 'expenses', element: <ExpensesPage /> },
      { path: 'expenses/new', element: <NewExpensePage /> },
      { path: 'history', element: <HistoryPage /> },
      { path: 'history/:id', element: <DeliveryDetailPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: 'profile/edit', element: <EditProfilePage /> },
      { path: 'profile/stats', element: <StatsPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
]);

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#333',
              color: '#fff',
              fontSize: '14px',
              borderRadius: '8px',
              padding: '12px 16px',
            },
            success: {
              style: {
                background: '#16A34A',
              },
            },
            error: {
              style: {
                background: '#DC2626',
              },
            },
          }}
        />
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  );
}
