import { useState, useEffect, useCallback } from 'react';
import { usePremiumStore } from '../store/premium.store';

export function usePremium() {
  const {
    isPremium,
    status,
    error,
    setStatus,
    resetStatus,
    purchasePremium,
    restorePurchases,
  } = usePremiumStore();

  const [loading, setLoading] = useState(false);

  const checkPremiumStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/premium/status', {
        credentials: 'include',
      });
      const data = await response.json();
      setStatus(data);
      isPremium = data.isPremium;
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to check premium status');
    } finally {
      setLoading(false);
    }
  }, [isPremium, setError]);

  const handlePurchase = useCallback(async (priceId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/premium/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ priceId }),
        credentials: 'include',
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      }
      return data;
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create checkout session');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setError]);

  const handleRestore = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await restorePurchases();
      return data;
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to restore purchases');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setError]);

  useEffect(() => {
    checkPremiumStatus();
  }, [checkPremiumStatus]);

  return {
    isPremium,
    status,
    loading,
    error,
    checkPremiumStatus,
    handlePurchase,
    handleRestore,
    resetStatus,
  };
}