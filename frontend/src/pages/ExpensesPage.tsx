import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Fuel, Wrench, Car, Smartphone, MoreHorizontal, ArrowLeft, Camera, X, Upload } from 'lucide-react';
import { Card, Button, Input, Select, LoadingSpinner } from '@/components';
import { useExpenses } from '@/hooks';
import { formatCurrency, formatDate } from '@/utils/format';
import { EXPENSE_CATEGORIES, EXPENSE_STATUS_COLORS, EXPENSE_STATUS_LABELS, EXPENSE_CATEGORY_LABELS, type ExpenseCategory, type ExpenseStatus } from '@/types';
import { clsx } from 'clsx';

const categoryIcons: Record<ExpenseCategory, React.ElementType> = {
  FUEL: Fuel,
  MAINTENANCE: Wrench,
  PARKING: Car,
  PHONE_CREDIT: Smartphone,
  OTHER: MoreHorizontal,
};

export function ExpensesPage() {
  const navigate = useNavigate();
  const { expenses, isLoading, error } = useExpenses();

  const pendingExpenses = expenses.filter((e) => e.status === 'PENDING');
  const approvedExpenses = expenses.filter((e) => e.status === 'APPROVED');
  const rejectedExpenses = expenses.filter((e) => e.status === 'REJECTED');

  const totalPending = pendingExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalApproved = approvedExpenses.reduce((sum, e) => sum + e.amount, 0);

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
        <h2 className="text-xl font-bold text-gray-900">Expenses</h2>
        <Button onClick={() => navigate('/expenses/new')}>
          New Expense
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card className="bg-warning-50 border border-warning-100">
          <p className="text-sm text-warning-600 font-medium">Pending</p>
          <p className="text-2xl font-bold text-warning-700 mt-1">
            {formatCurrency(totalPending)}
          </p>
          <p className="text-xs text-warning-500 mt-1">
            {pendingExpenses.length} expense(s)
          </p>
        </Card>
        <Card className="bg-success-50 border border-success-100">
          <p className="text-sm text-success-600 font-medium">Approved</p>
          <p className="text-2xl font-bold text-success-700 mt-1">
            {formatCurrency(totalApproved)}
          </p>
          <p className="text-xs text-success-500 mt-1">
            {approvedExpenses.length} expense(s)
          </p>
        </Card>
      </div>

      {error ? (
        <Card>
          <div className="text-center py-4 text-danger-600">
            <p>Error: {error}</p>
          </div>
        </Card>
      ) : expenses.length === 0 ? (
        <Card>
          <div className="text-center py-8 text-gray-500">
            <p>No expenses recorded</p>
          </div>
        </Card>
      ) : (
        <>
          {pendingExpenses.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Pending</h3>
              <div className="space-y-2">
                {pendingExpenses.map((expense) => (
                  <ExpenseCard key={expense.id} expense={expense} />
                ))}
              </div>
            </div>
          )}

          {approvedExpenses.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Approved</h3>
              <div className="space-y-2">
                {approvedExpenses.map((expense) => (
                  <ExpenseCard key={expense.id} expense={expense} />
                ))}
              </div>
            </div>
          )}

          {rejectedExpenses.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Rejected</h3>
              <div className="space-y-2">
                {rejectedExpenses.map((expense) => (
                  <ExpenseCard key={expense.id} expense={expense} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function ExpenseCard({ expense }: { expense: { id: string; category: ExpenseCategory; amount: number; description: string | null; status: ExpenseStatus; created_at: string } }) {
  const Icon = categoryIcons[expense.category] || MoreHorizontal;

  return (
    <Card className="flex items-center gap-3 p-4">
      <div
        className={clsx(
          'w-10 h-10 rounded-xl flex items-center justify-center',
          expense.status === 'PENDING' && 'bg-warning-100 text-warning-600',
          expense.status === 'APPROVED' && 'bg-success-100 text-success-600',
          expense.status === 'REJECTED' && 'bg-danger-100 text-danger-600'
        )}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900">
          {EXPENSE_CATEGORY_LABELS[expense.category]}
        </p>
        {expense.description && (
          <p className="text-sm text-gray-500 truncate">{expense.description}</p>
        )}
        <p className="text-xs text-gray-400 mt-0.5">{formatDate(expense.created_at)}</p>
      </div>
      <div className="text-right">
        <p className="font-semibold text-gray-900">{formatCurrency(expense.amount)}</p>
        <span
          className={clsx(
            'text-xs px-2 py-0.5 rounded-full',
            EXPENSE_STATUS_COLORS[expense.status]
          )}
        >
          {EXPENSE_STATUS_LABELS[expense.status]}
        </span>
      </div>
    </Card>
  );
}

export function NewExpensePage() {
  const navigate = useNavigate();
  const { createExpense } = useExpenses();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    category: 'FUEL',
    amount: '',
    description: '',
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        setReceiptPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveReceipt = () => {
    setReceiptPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await createExpense({
        category: formData.category,
        amount: parseInt(formData.amount, 10),
        description: formData.description || undefined,
      });
      navigate('/expenses');
    } catch (err) {
      console.error('Failed to create expense:', err);
      alert('Failed to create expense. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/expenses')}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold text-gray-900">New Expense</h2>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Category"
            options={EXPENSE_CATEGORIES.map((c) => ({ value: c.value, label: c.label }))}
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          />

          <Input
            type="number"
            label="Amount (FCFA)"
            placeholder="Enter amount"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            required
          />

          <Input
            label="Description (optional)"
            placeholder="Describe the expense..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Receipt (optional)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileSelect}
              className="hidden"
            />
            
            {receiptPreview ? (
              <div className="relative">
                <img
                  src={receiptPreview}
                  alt="Receipt preview"
                  className="w-full h-48 object-cover rounded-xl"
                />
                <button
                  type="button"
                  onClick={handleRemoveReceipt}
                  className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-primary-300 transition-colors"
              >
                <div className="flex flex-col items-center gap-2">
                  <div className="flex gap-2">
                    <Camera className="w-8 h-8 text-gray-400" />
                    <Upload className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-500 font-medium">Take photo or upload receipt</p>
                  <p className="text-xs text-gray-400">PNG, JPG up to 5MB</p>
                </div>
              </button>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              fullWidth
              onClick={() => navigate('/expenses')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              fullWidth
              isLoading={isSubmitting}
              disabled={!formData.amount}
            >
              Submit
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}