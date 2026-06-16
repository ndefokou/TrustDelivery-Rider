import { useState, useEffect, useCallback } from 'react';
import { deliveryApi } from '@/utils/api';
import type { Delivery, DeliverySummary } from '@/types';

export function useDeliveries(status: string) {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDeliveries = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await deliveryApi.getByStatus(status);
      setDeliveries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch deliveries');
    } finally {
      setIsLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchDeliveries();
  }, [fetchDeliveries]);

  return { deliveries, isLoading, error, refetch: fetchDeliveries };
}

export function useDeliverySummary() {
  const [summary, setSummary] = useState<DeliverySummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await deliveryApi.getSummary();
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch summary');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  return { summary, isLoading, error, refetch: fetchSummary };
}

export function useDelivery(id: string | null) {
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setDelivery(null);
      setIsLoading(false);
      return;
    }

    const fetchDelivery = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await deliveryApi.getById(id);
        setDelivery(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch delivery');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDelivery();
  }, [id]);

  return { delivery, isLoading, error };
}