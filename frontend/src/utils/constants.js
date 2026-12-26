export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const EVENT_CATEGORIES = [
  { id: 'tech', label: 'Technology & AI', color: 'blue' },
  { id: 'business', label: 'Business & Startups', color: 'emerald' },
  { id: 'science', label: 'Science & Research', color: 'purple' },
  { id: 'arts', label: 'Arts & Culture', color: 'pink' },
  { id: 'sports', label: 'Sports & Fitness', color: 'amber' },
  { id: 'health', label: 'Health & Wellness', color: 'teal' },
  { id: 'education', label: 'Education & Careers', color: 'indigo' },
  { id: 'community', label: 'Community & Social', color: 'orange' },
];

export const COUNTRIES = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'GLOBAL', name: 'Global / Online', flag: '🌐' },
];

export const SOURCE_STATUS = {
  ACTIVE: 'active',
  PENDING: 'pending',
  ERROR: 'error',
  DISABLED: 'disabled',
};

export const TASK_STATUS = {
  QUEUED: 'queued',
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'failed',
};

export const PRICING_TIERS = {
  FREE: 'free',
  PRO: 'pro',
  ENTERPRISE: 'enterprise',
};
