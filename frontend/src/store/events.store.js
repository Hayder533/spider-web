import { create } from 'zustand';
import apiClient from '../api/client';

export const useEventsStore = create((set, get) => ({
  events: [],
  selectedEvent: null,
  loading: false,
  error: null,

  // Filters & Search
  filters: {
    category: '',
    source: '',
    startDate: '',
    endDate: '',
    status: '',
  },
  searchQuery: '',

  // Pagination
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },

  // Actions
  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
      pagination: { ...state.pagination, page: 1 }
    }));
    get().fetchEvents();
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
    // Debounce or immediate fetch depending on preference, here we trigger fetch or let component handle it
  },

  setPagination: (newPagination) => {
    set((state) => ({
      pagination: { ...state.pagination, ...newPagination }
    }));
    get().fetchEvents();
  },

  resetFilters: () => {
    set({
      filters: {
        category: '',
        source: '',
        startDate: '',
        endDate: '',
        status: '',
      },
      searchQuery: '',
      pagination: { ...get().pagination, page: 1 }
    });
    get().fetchEvents();
  },

  fetchEvents: async () => {
    set({ loading: true, error: null });
    try {
      const { filters, searchQuery, pagination } = get();

      const params = {
        page: pagination.page,
        limit: pagination.limit,
        search: searchQuery,
        ...filters,
      };

      // Clean empty parameters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === null || params[key] === undefined) {
          delete params[key];
        }
      });

      const response = await apiClient.get('/events', { params });

      set({
        events: response.data.events || response.data.data || response.data,
        pagination: {
          ...pagination,
          total: response.data.total || (response.data.events ? response.data.events.length : 0),
          totalPages: response.data.totalPages || 1,
        },
        loading: false,
      });
    } catch (error) {
      set({
        error: error.response?.data?.message || error.message || 'Failed to fetch events',
        loading: false,
      });
    }
  },

  fetchEventById: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await apiClient.get(`/events/${id}`);
      set({
        selectedEvent: response.data.event || response.data.data || response.data,
        loading: false,
      });
      return response.data;
    } catch (error) {
      set({
        error: error.response?.data?.message || error.message || 'Failed to fetch event details',
        loading: false,
      });
    }
  },

  clearSelectedEvent: () => set({ selectedEvent: null }),
}));
