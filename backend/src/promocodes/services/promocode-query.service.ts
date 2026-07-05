import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { PromocodeQueryDto } from '../dto/promocode.dto';
import {
  PaginatedResult,
  PromocodeListItem,
  PromocodeRow,
} from '../promocode.types';
import { PROMOCODES_QUERY_CACHE_PREFIX } from '../../common/query-cache.service';
import { CACHE_CLIENT, ICacheClient } from '../../redis/cache.client';
import {
  CLICKHOUSE_REPOSITORY,
  IClickHouseRepository,
} from '../../clickhouse/clickhouse.repository';

const CACHE_TTL = 60;

@Injectable()
export class PromocodeQueryService {
  constructor(
    @Inject(CLICKHOUSE_REPOSITORY) private readonly clickhouse: IClickHouseRepository,
    @Inject(CACHE_CLIENT) private readonly cache: ICacheClient,
  ) {}

  async findAll(query: PromocodeQueryDto): Promise<PaginatedResult<PromocodeListItem>> {
    const cacheKey = `${PROMOCODES_QUERY_CACHE_PREFIX}list:${JSON.stringify(query)}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) {
      return JSON.parse(cached) as PaginatedResult<PromocodeListItem>;
    }

    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;
    const { rows, total } = await this.clickhouse.findPromocodes(query);

    const result: PaginatedResult<PromocodeListItem> = {
      data: rows.map((row) => this.mapRow(row)),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };

    await this.cache.setex(cacheKey, CACHE_TTL, JSON.stringify(result));
    return result;
  }

  async findOne(id: string): Promise<PromocodeListItem> {
    const cacheKey = `${PROMOCODES_QUERY_CACHE_PREFIX}one:${id}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) {
      return JSON.parse(cached) as PromocodeListItem;
    }

    const row = await this.clickhouse.findPromocodeById(id);
    if (!row) {
      throw new NotFoundException(`Promocode ${id} not found`);
    }

    const item = this.mapRow(row);
    await this.cache.setex(cacheKey, CACHE_TTL, JSON.stringify(item));
    return item;
  }

  private mapRow(row: PromocodeRow): PromocodeListItem {
    return {
      id: row.id,
      code: row.code,
      description: row.description,
      discountType: row.discount_type,
      discountValue: row.discount_value,
      startDate: row.start_date,
      endDate: row.end_date,
      maxUses: row.max_uses,
      usedCount: row.used_count,
      isActive: row.is_active === 1,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
