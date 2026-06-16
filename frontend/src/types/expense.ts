export type ExpenseStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type ExpenseCategory = 'FUEL' | 'MAINTENANCE' | 'PARKING' | 'PHONE_CREDIT' | 'OTHER';

export interface Expense {
  id: string;
  rider_id: string;
  category: ExpenseCategory;
  amount: number;
  description: string | null;
  receipt_url: string | null;
  status: ExpenseStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateExpenseRequest {
  category: string;
  amount: number;
  description?: string;
}

export interface ExpenseSummary {
  total_expenses: number;
  pending_expenses: number;
  approved_expenses: number;
  rejected_expenses: number;
}

export const EXPENSE_CATEGORIES = [
  { value: 'FUEL', label: 'Fuel' },
  { value: 'MAINTENANCE', label: 'Maintenance' },
  { value: 'PARKING', label: 'Parking' },
  { value: 'PHONE_CREDIT', label: 'Phone Credit' },
  { value: 'OTHER', label: 'Other' },
] as const;

export const EXPENSE_STATUS_COLORS: Record<ExpenseStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
};

export const EXPENSE_STATUS_LABELS: Record<ExpenseStatus, string> = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  FUEL: 'Fuel',
  MAINTENANCE: 'Maintenance',
  PARKING: 'Parking',
  PHONE_CREDIT: 'Phone Credit',
  OTHER: 'Other',
};