export const CLICKHOUSE_REPOSITORY = 'CLICKHOUSE_REPOSITORY';

export interface UsageInsertRow {
  id: string;
  promocode_id: string;
  code: string;
  order_amount: number;
  discount_amount: number;
  used_at: string;
}

export interface PromocodesListResult {
  rows: import('../promocodes/promocode.types').PromocodeRow[];
  total: number;
}

export interface UsagesListResult {
  rows: UsageInsertRow[];
  total: number;
}

export interface IClickHouseRepository {
  insertPromocode(row: import('../promocodes/promocode.types').PromocodeRow): Promise<void>;
  insertUsage(row: UsageInsertRow): Promise<void>;
  findPromocodes(
    query: import('../promocodes/dto/promocode.dto').PromocodeQueryDto,
  ): Promise<PromocodesListResult>;
  findPromocodeById(id: string): Promise<import('../promocodes/promocode.types').PromocodeRow | null>;
  getPromocodesStats(): Promise<{ total: number; active: number }>;
  getUsageStats(): Promise<{
    totalUsages: number;
    totalDiscount: number;
    totalOrderAmount: number;
  }>;
  getTopPromocodes(limit: number): Promise<
    Array<{ code: string; usage_count: number; total_discount: number }>
  >;
  findUsages(
    query: import('../promocodes/dto/promocode.dto').UsageQueryDto,
  ): Promise<UsagesListResult>;
}
