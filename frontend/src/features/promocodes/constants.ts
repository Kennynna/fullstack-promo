export const PROMOCODES_SORT_FIELD_MAP: Record<string, string> = {
  code: 'code',
  discountValue: 'discount_value',
  startDate: 'start_date',
  endDate: 'end_date',
  maxUses: 'max_uses',
  usedCount: 'used_count',
  isActive: 'is_active',
  createdAt: 'created_at',
};

export const DEFAULT_PROMOCODES_SORTING = [{ id: 'createdAt', desc: true }] as const;
