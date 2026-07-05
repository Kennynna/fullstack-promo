export type DiscountType = 'percentage' | 'fixed';

export interface Promocode {
  id: string;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  startDate: string;
  endDate: string;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PromocodeFilters {
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  search: string;
  isActive: string;
}

export interface Usage {
  id: string;
  promocodeId: string;
  code: string;
  orderAmount: number;
  discountAmount: number;
  usedAt: string;
}

export interface UsageFilters {
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  code: string;
  dateFrom: string;
  dateTo: string;
}

export interface AnalyticsSummary {
  totalPromocodes: number;
  activePromocodes: number;
  totalUsages: number;
  totalDiscountGiven: number;
  totalOrderAmount: number;
  topPromocodes: Array<{
    code: string;
    usageCount: number;
    totalDiscount: number;
  }>;
}

export interface CreatePromocodePayload {
  code: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  startDate: string;
  endDate: string;
  maxUses: number;
  isActive?: boolean;
}

export interface UpdatePromocodePayload extends Partial<CreatePromocodePayload> {}
