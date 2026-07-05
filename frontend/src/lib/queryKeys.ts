import type { PromocodeFilters, UsageFilters } from '../types';

export const queryKeys = {
  promocodes: {
    all: ['promocodes'] as const,
    list: (filters: PromocodeFilters) => ['promocodes', filters] as const,
  },
  analytics: {
    all: ['analytics'] as const,
    summary: ['analytics', 'summary'] as const,
  },
  usages: {
    all: ['usages'] as const,
    list: (filters: UsageFilters) => ['usages', filters] as const,
  },
};
