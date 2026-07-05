export const USAGES_SORT_FIELD_MAP: Record<string, string> = {
  code: 'code',
  orderAmount: 'order_amount',
  discountAmount: 'discount_amount',
  usedAt: 'used_at',
};

export const DEFAULT_USAGES_SORTING = [{ id: 'usedAt', desc: true }] as const;
