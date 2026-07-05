export enum DiscountType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed',
}

export interface PromocodeDocument {
  _id: string;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  startDate: Date;
  endDate: Date;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PromocodeRow {
  id: string;
  code: string;
  description: string;
  discount_type: string;
  discount_value: number;
  start_date: string;
  end_date: string;
  max_uses: number;
  used_count: number;
  is_active: number;
  created_at: string;
  updated_at: string;
  version?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PromocodeListItem {
  id: string;
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  startDate: string;
  endDate: string;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UsageRow {
  id: string;
  promocodeId: string;
  code: string;
  orderAmount: number;
  discountAmount: number;
  usedAt: string;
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
