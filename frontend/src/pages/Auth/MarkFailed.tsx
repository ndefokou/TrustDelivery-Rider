import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { Card, Button, Select, Textarea } from '@/components';
import { deliveryApi } from '@/utils/api';
import { FAILURE_REASONS } from '@/types';
import { LoadingSpinner } from '@/components/Loading';

export function MarkFailedPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) {
      setError('Please select a reason');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await deliveryApi.markFailed({
        delivery_id: id!,
        failure_reason: reason,
        failure_notes: notes || undefined,
      });
      navigate('/deliveries');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark delivery as failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-md mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <Card>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-danger-100 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-danger-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Mark as Failed</h1>
              <p className="text-sm text-gray-500">Why couldn't this delivery be completed?</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-danger-50 border border-danger-200 rounded-lg">
              <p className="text-sm text-danger-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Select
              label="Failure Reason"
              options={[
                { value: '', label: 'Select a reason' },
                ...FAILURE_REASONS.map((r) => ({ value: r.value, label: r.label })),
              ]}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />

            {reason === 'OTHER' && (
              <Textarea
                label="Additional Notes"
                placeholder="Please describe what happened..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                required
              />
            )}

            <div className="bg-warning-50 border border-warning-200 rounded-lg p-4">
              <p className="text-sm text-warning-800">
                <strong>Note:</strong> This action cannot be undone. Please make sure all other options have been exhausted before marking as failed.
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="secondary"
                fullWidth
                onClick={() => navigate(-1)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="danger"
                fullWidth
                isLoading={isLoading}
                disabled={!reason}
              >
                {isLoading ? <LoadingSpinner size="sm" /> : 'Confirm Failure'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}