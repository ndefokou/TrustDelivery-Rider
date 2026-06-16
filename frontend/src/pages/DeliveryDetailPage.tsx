import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, MapPin, Package, Clock, AlertTriangle } from 'lucide-react';
import { Card, Button, Badge, LoadingSpinner, Modal, Input, Textarea, Select } from '@/components';
import { useDelivery } from '@/hooks';
import { deliveryApi } from '@/utils/api';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { STATUS_LABELS, FAILURE_REASONS, type DeliveryStatus } from '@/types';

export function DeliveryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { delivery, isLoading, error } = useDelivery(id || null);

  const [showStartModal, setShowStartModal] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [showFailModal, setShowFailModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [selectedReason, setSelectedReason] = useState('');
  const [failureNotes, setFailureNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !delivery) {
    return (
      <div className="text-center py-8">
        <p className="text-danger-600">Error: {error || 'Delivery not found'}</p>
        <Button onClick={() => navigate('/deliveries')} className="mt-4">
          Back to Deliveries
        </Button>
      </div>
    );
  }

  const handleStartDelivery = async () => {
    setIsSubmitting(true);
    try {
      await deliveryApi.start(delivery.id);
      setShowStartModal(false);
      navigate(0);
    } catch (err) {
      console.error('Failed to start delivery:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpCode.length < 4) return;
    setIsSubmitting(true);
    try {
      await deliveryApi.verifyOtp({ delivery_id: delivery.id, otp_code: otpCode });
      setShowOtpModal(false);
      navigate('/deliveries');
    } catch (err) {
      console.error('Failed to verify OTP:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkFailed = async () => {
    if (!selectedReason) return;
    setIsSubmitting(true);
    try {
      await deliveryApi.markFailed({
        delivery_id: delivery.id,
        failure_reason: selectedReason,
        failure_notes: failureNotes || undefined,
      });
      setShowFailModal(false);
      navigate('/deliveries');
    } catch (err) {
      console.error('Failed to mark delivery as failed:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status: DeliveryStatus) => {
    switch (status) {
      case 'ASSIGNED':
        return 'primary';
      case 'IN_TRANSIT':
        return 'warning';
      case 'DELIVERED':
        return 'success';
      case 'FAILED':
        return 'danger';
      default:
        return 'gray';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/deliveries')}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <p className="text-sm text-gray-500">ID: {delivery.id.slice(0, 8).toUpperCase()}</p>
          <Badge variant={getStatusColor(delivery.status as DeliveryStatus)}>
            {STATUS_LABELS[delivery.status as DeliveryStatus] || delivery.status}
          </Badge>
        </div>
      </div>

      <Card>
        <h3 className="font-semibold text-gray-900 mb-3">Customer Information</h3>
        <div className="space-y-3">
          <div>
            <p className="text-sm text-gray-500">Customer Name</p>
            <p className="font-medium">{delivery.customer_name}</p>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Phone</p>
              <p className="font-medium">{delivery.customer_phone}</p>
            </div>
            <a
              href={`tel:${delivery.customer_phone}`}
              className="flex items-center gap-2 px-4 py-2 bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100 transition-colors"
            >
              <Phone className="w-4 h-4" />
              Call
            </a>
          </div>
          <div>
            <p className="text-sm text-gray-500">Delivery Address</p>
            <div className="flex items-start gap-2 mt-1">
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
              <p className="font-medium">{delivery.delivery_address}</p>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold text-gray-900 mb-3">Product Information</h3>
        <div className="space-y-3">
          <div>
            <p className="text-sm text-gray-500">Description</p>
            <p className="font-medium">{delivery.product_description}</p>
          </div>
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-gray-400" />
            <p className="font-medium">{formatCurrency(delivery.product_value)}</p>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <p className="text-sm text-gray-500">Delivery Fee</p>
            <p className="text-xl font-bold text-primary-600">
              {formatCurrency(delivery.delivery_fee)}
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold text-gray-900 mb-3">Delivery Status</h3>
        <div className="space-y-3">
          {delivery.assigned_at && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                <Clock className="w-4 h-4 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Assigned</p>
                <p className="font-medium">{formatDateTime(delivery.assigned_at)}</p>
              </div>
            </div>
          )}
          {delivery.started_at && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-warning-100 flex items-center justify-center">
                <Package className="w-4 h-4 text-warning-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">In Transit</p>
                <p className="font-medium">{formatDateTime(delivery.started_at)}</p>
              </div>
            </div>
          )}
          {delivery.completed_at && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-success-100 flex items-center justify-center">
                <Package className="w-4 h-4 text-success-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Completed</p>
                <p className="font-medium">{formatDateTime(delivery.completed_at)}</p>
              </div>
            </div>
          )}
          {delivery.expected_delivery_time && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                <Clock className="w-4 h-4 text-gray-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Expected Delivery</p>
                <p className="font-medium">{formatDateTime(delivery.expected_delivery_time)}</p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {delivery.status === 'FAILED' && delivery.failure_reason && (
        <Card className="border-danger-200 bg-danger-50">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-danger-600 mt-0.5" />
            <div>
              <p className="font-semibold text-danger-800">Delivery Failed</p>
              <p className="text-sm text-danger-700 mt-1">{delivery.failure_reason}</p>
              {delivery.failure_notes && (
                <p className="text-sm text-danger-600 mt-1">{delivery.failure_notes}</p>
              )}
            </div>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {delivery.status === 'ASSIGNED' && (
          <>
            <Button fullWidth onClick={() => setShowStartModal(true)}>
              Start Delivery
            </Button>
            <Button
              variant="danger"
              fullWidth
              onClick={() => setShowFailModal(true)}
            >
              Mark as Failed
            </Button>
          </>
        )}

        {delivery.status === 'IN_TRANSIT' && (
          <>
            <Button fullWidth onClick={() => setShowOtpModal(true)}>
              Verify OTP
            </Button>
            <Button
              variant="danger"
              fullWidth
              onClick={() => setShowFailModal(true)}
            >
              Mark as Failed
            </Button>
          </>
        )}
      </div>

      <Modal
        isOpen={showStartModal}
        onClose={() => setShowStartModal(false)}
        title="Confirm Start"
      >
        <p className="text-gray-600 mb-6">
          Are you sure you want to start this delivery?
        </p>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            fullWidth
            onClick={() => setShowStartModal(false)}
          >
            Cancel
          </Button>
          <Button
            fullWidth
            onClick={handleStartDelivery}
            isLoading={isSubmitting}
          >
            Confirm
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={showOtpModal}
        onClose={() => setShowOtpModal(false)}
        title="OTP Verification"
      >
        <p className="text-gray-600 mb-4">
          Ask the customer for the OTP code and enter it below.
        </p>
        <Input
          type="text"
          placeholder="OTP Code (4 digits)"
          value={otpCode}
          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
          className="text-center text-2xl tracking-[1em]"
          maxLength={4}
        />
        <div className="flex gap-3 mt-6">
          <Button
            variant="secondary"
            fullWidth
            onClick={() => setShowOtpModal(false)}
          >
            Cancel
          </Button>
          <Button
            fullWidth
            onClick={handleVerifyOtp}
            isLoading={isSubmitting}
            disabled={otpCode.length < 4}
          >
            Verify
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={showFailModal}
        onClose={() => setShowFailModal(false)}
        title="Failure Reason"
      >
        <div className="space-y-4">
          <Select
            label="Reason"
            options={[
              { value: '', label: 'Select a reason' },
              ...FAILURE_REASONS.map((r) => ({ value: r.value, label: r.label })),
            ]}
            value={selectedReason}
            onChange={(e) => setSelectedReason(e.target.value)}
          />
          {selectedReason === 'OTHER' && (
            <Textarea
              label="Description"
              placeholder="Describe the reason for failure..."
              value={failureNotes}
              onChange={(e) => setFailureNotes(e.target.value)}
              rows={3}
            />
          )}
        </div>
        <div className="flex gap-3 mt-6">
          <Button
            variant="secondary"
            fullWidth
            onClick={() => setShowFailModal(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            fullWidth
            onClick={handleMarkFailed}
            isLoading={isSubmitting}
            disabled={!selectedReason}
          >
            Confirm
          </Button>
        </div>
      </Modal>
    </div>
  );
}