import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, MapPin, Package, Clock, AlertTriangle, Banknote, Check, X } from 'lucide-react';
import { Card, Button, Badge, LoadingSpinner, Modal, Input, Textarea, Select } from '@/components';
import { useDelivery } from '@/hooks';
import { deliveryApi } from '@/utils/api';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { STATUS_LABELS, FAILURE_REASONS, type DeliveryStatus, type CollectionStatus } from '@/types';

export function DeliveryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { delivery, isLoading, error } = useDelivery(id || null);

  const [showStartModal, setShowStartModal] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [showFailModal, setShowFailModal] = useState(false);
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [selectedReason, setSelectedReason] = useState('');
  const [failureNotes, setFailureNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [collected, setCollected] = useState<boolean | null>(null);
  const [amountCollected, setAmountCollected] = useState<number>(0);
  const [collectionNotes, setCollectionNotes] = useState('');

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
      
      if (delivery.collect_payment && delivery.amount_to_collect && delivery.collection_status === 'pending') {
        setShowCollectionModal(true);
        setAmountCollected(delivery.amount_to_collect);
      } else {
        navigate('/deliveries');
      }
    } catch (err) {
      console.error('Failed to verify OTP:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmCollection = async () => {
    if (collected === null) return;
    setIsSubmitting(true);
    try {
      await deliveryApi.confirmCollection({
        delivery_id: delivery.id,
        collected: collected,
        amount_collected: collected ? amountCollected : undefined,
        rider_notes: !collected && collectionNotes ? collectionNotes : undefined,
      });
      setShowCollectionModal(false);
      navigate('/deliveries');
    } catch (err) {
      console.error('Failed to confirm collection:', err);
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
      case 'assigned':
        return 'primary';
      case 'in_transit':
        return 'warning';
      case 'delivered':
        return 'success';
      case 'failed':
        return 'danger';
      default:
        return 'gray';
    }
  };

  const getCollectionStatusColor = (status: CollectionStatus | null) => {
    switch (status) {
      case 'collected':
        return 'success';
      case 'not_collected':
        return 'danger';
      default:
        return 'warning';
    }
  };

  const collectionStatus = delivery?.collection_status;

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
              {formatCurrency(delivery.delivery_cost)}
            </p>
          </div>
        </div>
      </Card>

      {delivery.collect_payment && delivery.amount_to_collect && (
        <Card className="border-2 border-amber-300 bg-amber-50">
          <div className="flex items-center gap-2 mb-3">
            <Banknote className="w-5 h-5 text-amber-600" />
            <h3 className="font-semibold text-amber-900">CASH COLLECTION REQUIRED</h3>
          </div>
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-500">Amount to Collect</p>
            <p className="text-2xl font-bold text-amber-900">{formatCurrency(delivery.amount_to_collect)} FCFA</p>
          </div>
          {collectionStatus && (
            <div className="mt-3 flex items-center gap-2">
              <span className="text-sm text-amber-700">Status:</span>
              <Badge variant={getCollectionStatusColor(collectionStatus)}>
                {collectionStatus === 'collected' ? 'Collected' : 
                 collectionStatus === 'not_collected' ? 'Not Collected' : 'Pending'}
              </Badge>
            </div>
          )}
        </Card>
      )}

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
          {delivery.picked_up_at && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-warning-100 flex items-center justify-center">
                <Package className="w-4 h-4 text-warning-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">In Transit</p>
                <p className="font-medium">{formatDateTime(delivery.picked_up_at)}</p>
              </div>
            </div>
          )}
          {delivery.delivered_at && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-success-100 flex items-center justify-center">
                <Package className="w-4 h-4 text-success-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Completed</p>
                <p className="font-medium">{formatDateTime(delivery.delivered_at)}</p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {delivery.status === 'failed' && delivery.failure_reason && (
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
        {delivery.status === 'assigned' && (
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

        {delivery.status === 'in_transit' && (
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

        {delivery.status === 'delivered' && delivery.collect_payment && delivery.amount_to_collect && delivery.collection_status === 'pending' && (
          <Button fullWidth onClick={() => setShowCollectionModal(true)}>
            Confirm Cash Collection
          </Button>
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

      <Modal
        isOpen={showCollectionModal}
        onClose={() => setShowCollectionModal(false)}
        title="Confirm Cash Collection"
      >
        <div className="space-y-4">
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Banknote className="w-5 h-5 text-amber-600" />
              <span className="font-medium text-amber-900">Collection Required</span>
            </div>
            <p className="text-2xl font-bold text-amber-900">
              {formatCurrency(delivery.amount_to_collect || 0)} FCFA
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Did you collect the payment?</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => { setCollected(true); setAmountCollected(delivery.amount_to_collect || 0); }}
                className={`flex-1 p-4 border rounded-lg flex flex-col items-center gap-2 transition-colors
                  ${collected === true ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-300'}`}
              >
                <Check className={`w-6 h-6 ${collected === true ? 'text-green-600' : 'text-gray-400'}`} />
                <span className={`font-medium ${collected === true ? 'text-green-700' : 'text-gray-600'}`}>Yes</span>
              </button>
              <button
                type="button"
                onClick={() => { setCollected(false); setAmountCollected(0); }}
                className={`flex-1 p-4 border rounded-lg flex flex-col items-center gap-2 transition-colors
                  ${collected === false ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-red-300'}`}
              >
                <X className={`w-6 h-6 ${collected === false ? 'text-red-600' : 'text-gray-400'}`} />
                <span className={`font-medium ${collected === false ? 'text-red-700' : 'text-gray-600'}`}>No</span>
              </button>
            </div>
          </div>

          {collected === true && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount Collected (FCFA)
              </label>
              <Input
                type="number"
                value={amountCollected}
                onChange={(e) => setAmountCollected(parseInt(e.target.value) || 0)}
                min={0}
              />
            </div>
          )}

          {collected === false && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reason for not collecting
              </label>
              <Textarea
                placeholder="Please explain why payment was not collected..."
                value={collectionNotes}
                onChange={(e) => setCollectionNotes(e.target.value)}
                rows={3}
              />
            </div>
          )}
        </div>
        <div className="flex gap-3 mt-6">
          <Button
            variant="secondary"
            fullWidth
            onClick={() => setShowCollectionModal(false)}
          >
            Cancel
          </Button>
          <Button
            fullWidth
            onClick={handleConfirmCollection}
            isLoading={isSubmitting}
            disabled={collected === null}
          >
            Confirm Delivery
          </Button>
        </div>
      </Modal>
    </div>
  );
}