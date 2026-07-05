import type {
  AnalyticsSummary,
  CreatePromocodePayload,
  PaginatedResponse,
  Promocode,
  PromocodeFilters,
  UpdatePromocodePayload,
  Usage,
  UsageFilters,
} from '../types';
import { localDatetimeToIso } from '../lib/validation/utils';
import { request } from './request';

function withIsoDates<T extends { startDate?: string; endDate?: string }>(data: T): T {
  return {
    ...data,
    ...(data.startDate !== undefined && { startDate: localDatetimeToIso(data.startDate) }),
    ...(data.endDate !== undefined && { endDate: localDatetimeToIso(data.endDate) }),
  };
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

export const api = {
  getPromocodes: (filters: PromocodeFilters) =>
    request<PaginatedResponse<Promocode>>(
      `/promocodes${buildQuery({
        page: filters.page,
        pageSize: filters.pageSize,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
        search: filters.search,
        isActive: filters.isActive,
      })}`,
    ),

  getPromocode: (id: string) => request<Promocode>(`/promocodes/${id}`),

  createPromocode: (data: CreatePromocodePayload) =>
    request<Promocode>('/promocodes', {
      method: 'POST',
      body: JSON.stringify(withIsoDates(data)),
    }),

  updatePromocode: (id: string, data: UpdatePromocodePayload) =>
    request<Promocode>(`/promocodes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(withIsoDates(data)),
    }),

  deletePromocode: (id: string) =>
    request<void>(`/promocodes/${id}`, { method: 'DELETE' }),

  applyPromocode: (id: string, orderAmount: number) =>
    request<{ discountAmount: number }>(`/promocodes/${id}/apply`, {
      method: 'POST',
      body: JSON.stringify({ orderAmount }),
    }),

  getAnalyticsSummary: () => request<AnalyticsSummary>('/analytics/summary'),

  getUsages: (filters: UsageFilters) =>
    request<PaginatedResponse<Usage>>(
      `/analytics/usages${buildQuery({
        page: filters.page,
        pageSize: filters.pageSize,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
        code: filters.code,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
      })}`,
    ),
};
