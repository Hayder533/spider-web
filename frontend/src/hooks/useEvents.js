import { useState, useEffect, useCallback } from 'react';
import { useEventsStore } from '../store/events.store';
import apiClient from '../api/client';

export function useEvents() {
  const {
    events,
    pagination,
    filters,
    loading,
    error,
    setEvents,
    setFilters,
    setLoading,
    setError,
    updateEvent,
  } = useEventsStore();

  const [categories, setCategories] = useState([]);
  const [sources, setSources] = useState([]);

  const fetchEvents = useCallback(async (customFilters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const mergedFilters = { ...filters, ...customFilters };
      const queryParams = new URLSearchParams();

      Object.entries(mergedFilters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value);
        }
      });

      const response = await apiClient.get(`/events?${queryParams.toString()}`);

      // Support various API response wrappers
      const eventData = response.data?.data || response.data || [];
      const paginationData = response.data?.pagination || {
        page: 1,
        limit: 10,
        total: eventData.length,
        pages: 1,
      };

      setEvents(eventData, paginationData);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  }, [filters, setEvents, setLoading, setError]);

  const updateFilters = useCallback((newFilters) => {
    setFilters(newFilters);
  }, [setFilters]);

  const rsvpEvent = useCallback(async (eventId, status) => {
    try {
      const response = await apiClient.post(`/events/${eventId}/rsvp`, { status });
      const updated = response.data?.data || response.data;
      updateEvent(eventId, updated);
      return updated;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to RSVP for event');
    }
  }, [updateEvent]);

  useEffect(() => {
    fetchEvents();
  }, [filters, fetchEvents]);

  return {
    events,
    pagination,
    filters,
    loading,
    error,
    categories,
    sources,
    fetchEvents,
    updateFilters,
    rsvpEvent,
  };
}
