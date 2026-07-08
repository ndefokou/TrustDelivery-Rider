import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDelivery } from '@/hooks';
import { deliveryApi } from '@/utils/api';
import { formatCurrency, formatRelativeTime } from '@/utils/format';
import { STATUS_COLORS, STATUS_LABELS } from '@/types';
import { Badge, Button } from '@/components';

export function DeliveryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { delivery, isLoading, error, refetch } = useDelivery(id || null);
  const [updating, setUpdating] = useState(false);
  const [showProof, setShowProof] = useState(false);
  const [proofData, setProofData] = useState({
    recipient_name: '',
    notes: '',
  });

  const handleStatusUpdate = async (status: string, failureReason?: string) => {
    if (!id) return;
    setUpdating(true);
    try {
      await deliveryApi.updateStatus(id, { status: status as any, failure_reason: failureReason });
      refetch();
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setUpdating(false);
    }
  };

  const handleAccept = async () => {
    if (!id) return;
    setUpdating(true);
    try {
      await deliveryApi.accept(id);
      refetch();
    } catch (err) {
      console.error('Failed to accept:', err);
    } finally {
      setUpdating(false);
    }
  };

  const handleReject = async () => {
    if (!id) return;
    setUpdating(true);
    try {
      await deliveryApi.reject(id);
      navigate('/requests');
    } catch (err) {
      console.error('Failed to reject:', err);
    } finally {
      setUpdating(false);
    }
  };

  const handleSubmitProof = async () => {
    if (!id) return;
    setUpdating(true);
    try {
      await deliveryApi.uploadProof({
        delivery_id: id,
        recipient_name: proofData.recipient_name,
        notes: proofData.notes || undefined,
      });
      setShowProof(false);
      refetch();
    } catch (err) {
      console.error('Failed to upload proof:', err);
    } finally {
      setUpdating(false);
    }
  };

  const handleInternalAssign = async (name: string) => {
    if (!id) return;
    setUpdating(true);
    try {
      await deliveryApi.assignInternally(id, { assigned_to: name });
      refetch();
    } catch (err) {
      console.error('Failed to assign:', err);
    } finally {
      setUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-3/4"></div>
        <div className="h-48 bg-gray-200 rounded-lg"></div>
      </div>
    );
  }

  if (error || !delivery) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">{error || 'Delivery not found'}</p>
        <button onClick={() => navigate(-1)} className="text-primary-600 mt-2">Go back</button>
      </div>
    );
  }

  const timeline = [
    { label: 'Assigned', time: delivery.assigned_at, done: !!delivery.assigned_at },
    { label: 'Accepted', time: delivery.assigned_at, done: delivery.status !== 'awaiting_carrier_acceptance' },
    { label: 'Picked Up', time: delivery.picked_up_at, done: !!delivery.picked_up_at },
    { label: 'In Transit', time: null, done: ['in_transit', 'delivered'].includes(delivery.status) },
    { label: 'Delivered', time: delivery.delivered_at, done: !!delivery.delivered_at },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Delivery Details</h1>
          <p className="text-sm text-gray-500">TD-{delivery.id.slice(0, 5).toUpperCase()}</p>
        </div>
        <Badge className={STATUS_COLORS[delivery.status] || 'bg-gray-100 text-gray-800'}>
          {STATUS_LABELS[delivery.status] || delivery.status}
        </Badge>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3">Delivery Information</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Customer</span>
            <span className="text-gray-900">{delivery.customer_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Phone</span>
            <span className="text-gray-900">{delivery.customer_phone}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Product</span>
            <span className="text-gray-900">{delivery.product_description}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Distance <span className="text-xs text-gray-400">(info)</span></span>
            <span className="text-gray-400">{delivery.distance_km.toFixed(1)} km</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Cost <span className="text-xs text-gray-400">(zone)</span></span>
            <span className="text-gray-900 font-semibold">{formatCurrency(delivery.delivery_cost)}</span>
          </div>
          {delivery.pickup_address && (
            <div className="flex justify-between">
              <span className="text-gray-500">Pickup</span>
              <span className="text-gray-900 text-right max-w-[200px]">{delivery.pickup_address}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-500">Dropoff</span>
            <span className="text-gray-900 text-right max-w-[200px]">{delivery.delivery_address}</span>
          </div>
          {delivery.assigned_to && (
            <div className="flex justify-between">
              <span className="text-gray-500">Assigned To</span>
              <span className="text-gray-900">{delivery.assigned_to}</span>
            </div>
          )}
          {delivery.collect_payment && (
            <div className="flex justify-between">
              <span className="text-gray-500">Collect</span>
              <span className="text-red-600 font-semibold">{formatCurrency(delivery.amount_to_collect || 0)}</span>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-900 mb-3">Timeline</h3>
        <div className="space-y-3">
          {timeline.map((step) => (
            <div key={step.label} className="flex items-start gap-3">
              <div className={`w-3 h-3 rounded-full mt-1 ${step.done ? 'bg-green-500' : 'bg-gray-300'}`}></div>
              <div>
                <p className={`text-sm ${step.done ? 'text-gray-900' : 'text-gray-400'}`}>{step.label}</p>
                {step.time && (
                  <p className="text-xs text-gray-400">{formatRelativeTime(step.time)}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {delivery.status === 'awaiting_carrier_acceptance' && (
        <div className="flex gap-3">
          <Button
            onClick={handleAccept}
            disabled={updating}
            className="flex-1 bg-green-600 text-white hover:bg-green-700"
          >
            {updating ? 'Accepting...' : 'Accept Delivery'}
          </Button>
          <Button
            onClick={handleReject}
            disabled={updating}
            className="flex-1 bg-red-600 text-white hover:bg-red-700"
          >
            {updating ? 'Rejecting...' : 'Reject'}
          </Button>
        </div>
      )}

      {delivery.status === 'accepted' && (
        <div className="space-y-3">
          <Button
            onClick={() => handleStatusUpdate('picked_up')}
            disabled={updating}
            className="w-full bg-purple-600 text-white hover:bg-purple-700"
          >
            {updating ? 'Updating...' : 'Mark as Picked Up'}
          </Button>
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Internal Assignment</h3>
            <p className="text-sm text-gray-500 mb-3">Assign a rider or team internally</p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Pierre, Motorbike Team A"
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const target = e.target as HTMLInputElement;
                    if (target.value.trim()) {
                      handleInternalAssign(target.value.trim());
                      target.value = '';
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}

      {(delivery.status === 'picked_up' || delivery.status === 'in_transit') && (
        <div className="space-y-3">
          {delivery.status === 'picked_up' && (
            <Button
              onClick={() => handleStatusUpdate('in_transit')}
              disabled={updating}
              className="w-full bg-orange-600 text-white hover:bg-orange-700"
            >
              {updating ? 'Updating...' : 'Mark In Transit'}
            </Button>
          )}
          <Button
            onClick={() => setShowProof(true)}
            className="w-full bg-green-600 text-white hover:bg-green-700"
          >
            Mark as Delivered
          </Button>
          <Button
            onClick={() => handleStatusUpdate('failed', 'Carrier marked as failed')}
            disabled={updating}
            className="w-full bg-red-600 text-white hover:bg-red-700"
          >
            {updating ? 'Updating...' : 'Mark as Failed'}
          </Button>
        </div>
      )}

      {showProof && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 space-y-3">
          <h3 className="font-semibold text-gray-900">Proof of Delivery</h3>
          <div>
            <label className="text-sm text-gray-500 block mb-1">Recipient Name *</label>
            <input
              type="text"
              value={proofData.recipient_name}
              onChange={(e) => setProofData(prev => ({ ...prev, recipient_name: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder="Name of person who received the package"
            />
          </div>
          <div>
            <label className="text-sm text-gray-500 block mb-1">Notes</label>
            <textarea
              value={proofData.notes}
              onChange={(e) => setProofData(prev => ({ ...prev, notes: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder="Delivery notes (e.g., Delivered to front gate)"
              rows={3}
            />
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleSubmitProof}
              disabled={updating || !proofData.recipient_name}
              className="flex-1 bg-green-600 text-white hover:bg-green-700"
            >
              {updating ? 'Submitting...' : 'Submit Proof'}
            </Button>
            <Button
              onClick={() => setShowProof(false)}
              className="flex-1 bg-gray-200 text-gray-700 hover:bg-gray-300"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {delivery.recipient_name && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
          <h3 className="font-semibold text-gray-900 mb-2">Proof of Delivery</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Recipient</span>
              <span className="text-gray-900">{delivery.recipient_name}</span>
            </div>
            {delivery.proof_notes && (
              <div className="flex justify-between">
                <span className="text-gray-500">Notes</span>
                <span className="text-gray-900">{delivery.proof_notes}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}