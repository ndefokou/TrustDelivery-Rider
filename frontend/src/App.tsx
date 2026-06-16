import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/hooks';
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
import { VerifyOTPPage, MarkFailedPage } from '@/pages/Auth';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

const router = createBrowserRouter([
  {
    element: <AuthProvider><AppLayout /></AuthProvider>,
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
    </QueryClientProvider>
  );
}
