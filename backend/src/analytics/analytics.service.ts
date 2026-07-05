import { Injectable, Inject } from '@nestjs/common';
import { UsageQueryDto } from '../promocodes/dto/promocode.dto';
import {
  AnalyticsSummary,
  PaginatedResult,
  UsageRow,
} from '../promocodes/promocode.types';
import { ANALYTICS_QUERY_CACHE_PREFIX } from '../common/query-cache.service';
import { CACHE_CLIENT, ICacheClient } from '../redis/cache.client';
import {
  CLICKHOUSE_REPOSITORY,
  IClickHouseRepository,
} from '../clickhouse/clickhouse.repository';

const CACHE_TTL = 30;

@Injectable()
export class AnalyticsService {
  constructor(
    @Inject(CLICKHOUSE_REPOSITORY) private readonly clickhouse: IClickHouseRepository,
    @Inject(CACHE_CLIENT) private readonly cache: ICacheClient,
  ) {}

  async getSummary(): Promise<AnalyticsSummary> {
    const cacheKey = `${ANALYTICS_QUERY_CACHE_PREFIX}summary`;
    const cached = await this.cache.get(cacheKey);
    if (cached) {
      return JSON.parse(cached) as AnalyticsSummary;
    }

    const promocodesStats = await this.clickhouse.getPromocodesStats();
    const usageStats = await this.clickhouse.getUsageStats();
    const topPromocodes = await this.clickhouse.getTopPromocodes(5);

    const summary: AnalyticsSummary = {
      totalPromocodes: promocodesStats.total,
      activePromocodes: promocodesStats.active,
      totalUsages: usageStats.totalUsages,
      totalDiscountGiven: usageStats.totalDiscount,
      totalOrderAmount: usageStats.totalOrderAmount,
      topPromocodes: topPromocodes.map((row) => ({
        code: row.code,
        usageCount: row.usage_count,
        totalDiscount: row.total_discount,
      })),
    };

    await this.cache.setex(cacheKey, CACHE_TTL, JSON.stringify(summary));
    return summary;
  }

  async getUsages(query: UsageQueryDto): Promise<PaginatedResult<UsageRow>> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;
    const { rows, total } = await this.clickhouse.findUsages(query);

    return {
      data: rows.map((row) => ({
        id: row.id,
        promocodeId: row.promocode_id,
        code: row.code,
        orderAmount: row.order_amount,
        discountAmount: row.discount_amount,
        usedAt: row.used_at,
      })),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };
  }
}
