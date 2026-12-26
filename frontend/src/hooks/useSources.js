import { useState, useEffect, useCallback } from 'react';
import { useSourcesStore } from '../store/sources.store';
import apiClient from '../api';

export function useSources() {
  const {
    sources,
    pagination,
    loading,
    error,
    setSources,
    setPagination,
    setLoading,
    setError,
    fetchSources,
  } = useSourcesStore();

  const loadSources = useCallback(async (customFilters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/sources', {
        params: { ...customFilters },
      });

      const data = response.data?.data || response.data || [];
      setSources(data);
      setPagination({
        page: 1,
        limit: 10,
        total: response.data?.total || data.length,
        totalPages: response.data?.totalPages || 1,
      });
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || 'Failed to fetch sources'
      );
    } finally {
      setLoading(false);
    }
  }, [setSources, setPagination, setLoading, setError]);

  const refreshSources = useCallback(async () => {
    try {
      const data = await fetchSources();
      return data;
    } catch (err) {
      setError(err.message || 'Failed to refresh sources');
      throw err;
    }
  }, [fetchSources]);

  useEffect(() => {
    loadSources();
  }, [loadSources]);

  return {
    sources,
    pagination,
    loading,
    error,
    fetchSources,
    refreshSources,
    loadSources,
  };
}

export default useSources;