import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import client from '../api/client';

export const usePremiumStore = create(
  persist(
    (set, get) => ({
      // Premium subscription status
      isPremium: false,
      subscriptionTier: null,
      isSubscribing: false,
      isLoadingPremium: false,
      error: null,

      // Export modal state
      isExportModalOpen: false,
      exportType: null,
      exportData: null,
      isExporting: false,
      exportError: null,

      // Actions - Premium subscription
      checkPremiumStatus: async () => {
        set({ isLoadingPremium: true, error: null });
        try {
          const response = await client.get('/premium/status');
          set({
            isPremium: response.data.isPremium || false,
            subscriptionTier: response.data.subscriptionTier || null,
            isLoadingPremium: false,
          });
        } catch (error) {
          const message = error.response?.data?.message || error.message || 'Failed to check premium status';
          set({ isLoadingPremium: false, error: message });
        }
      },

      subscribe: async (planData) => {
        set({ isSubscribing: true, error: null });
        try {
          const response = await client.post('/premium/subscribe', planData);
          set({
            isPremium: response.data.isPremium || true,
            subscriptionTier: response.data.subscriptionTier || planData.tier,
            isSubscribing: false,
          });
          return { success: true };
        } catch (error) {
          const message = error.response?.data?.message || error.message || 'Subscription failed';
          set({ isSubscribing: false, error: message });
          return { success: false, error: message };
        }
      },

      cancelSubscription: async () => {
        set({ isSubscribing: true, error: null });
        try {
          const response = await client.post('/premium/cancel');
          set({
            isPremium: response.data.isPremium || false,
            subscriptionTier: response.data.subscriptionTier || null,
            isSubscribing: false,
          });
          return { success: true };
        } catch (error) {
          const message = error.response?.data?.message || error.message || 'Cancellation failed';
          set({ isSubscribing: false, error: message });
          return { success: false, error: message };
        }
      },

      // Actions - Export modal
      openExportModal: (type, initialData = null) => {
        set({
          isExportModalOpen: true,
          exportType: type,
          exportData: initialData,
          exportError: null,
        });
      },

      closeExportModal: () => {
        set({
          isExportModalOpen: false,
          exportType: null,
          exportData: null,
          exportError: null,
        });
      },

      setExportType: (type) => {
        set({ exportType: type });
      },

      setExportData: (data) => {
        set({ exportData: data });
      },

      // Start export process
      exportData: async (format) => {
        set({ isExporting: true, exportError: null });
        try {
          const response = await client.post('/export', {
            format,
            data: get().exportData,
          });
          set({
            exportData: response.data,
            isExporting: false,
          });
          // Auto-close after successful export
          setTimeout(() => closeExportModal(), 3000);
          return { success: true, data: response.data };
        } catch (error) {
          const message = error.response?.data?.message || error.message || 'Export failed';
          set({ isExporting: false, exportError: message });
          return { success: false, error: message };
        }
      },

      // Clear errors
      clearError: () => set({ error: null }),
      clearExportError: () => set({ exportError: null }),
    }),
    {
      name: 'premium-storage',
      partialize: (state) => ({
        isPremium: state.isPremium,
        subscriptionTier: state.subscriptionTier,
        isExportModalOpen: state.isExportModalOpen,
        exportType: state.exportType,
      }),
    }
  )
);