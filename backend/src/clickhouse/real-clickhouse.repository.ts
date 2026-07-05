import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClickHouseClient } from './clickhouse.client.factory';
import { PromocodeQueryDto, UsageQueryDto } from '../promocodes/dto/promocode.dto';
import { PromocodeRow } from '../promocodes/promocode.types';
import {
  CLICKHOUSE_REPOSITORY,
  IClickHouseRepository,
  PromocodesListResult,
  UsageInsertRow,
  UsagesListResult,
} from './clickhouse.repository';

const SORTABLE_COLUMNS: Record<string, string> = {
  code: 'code',
  discount_value: 'discount_value',
  start_date: 'start_date',
  end_date: 'end_date',
  max_uses: 'max_uses',
  used_count: 'used_count',
  is_active: 'is_active',
  created_at: 'created_at',
  updated_at: 'updated_at',
};

@Injectable()
export class RealClickHouseRepository implements IClickHouseRepository, OnModuleInit {
  private readonly database: string;
  private client!: ReturnType<typeof createClickHouseClient>;

  constructor(private readonly config: ConfigService) {
    this.database = this.config.get('CLICKHOUSE_DATABASE', 'promocodes_analytics');
  }

  async onModuleInit(): Promise<void> {
    this.client = createClickHouseClient(this.config, this.database);

    const admin = createClickHouseClient(this.config);

    await admin.command({ query: `CREATE DATABASE IF NOT EXISTS ${this.database}` });
    await admin.command({
      query: `
        CREATE TABLE IF NOT EXISTS ${this.database}.promocodes (
          id String, code String, description String,
          discount_type LowCardinality(String), discount_value Float64,
          start_date DateTime, end_date DateTime, max_uses UInt32, used_count UInt32,
          is_active UInt8, created_at DateTime, updated_at DateTime, version UInt64
        ) ENGINE = ReplacingMergeTree(version) ORDER BY (id, code)
      `,
    });
    await admin.command({
      query: `
        CREATE TABLE IF NOT EXISTS ${this.database}.promocode_usages (
          id String, promocode_id String, code String,
          order_amount Float64, discount_amount Float64, used_at DateTime
        ) ENGINE = MergeTree() ORDER BY (used_at, promocode_id)
      `,
    });
    await admin.close();
  }

  async insertPromocode(row: PromocodeRow): Promise<void> {
    await this.client.insert({
      table: `${this.database}.promocodes`,
      values: [row],
      format: 'JSONEachRow',
    });
  }

  async insertUsage(row: UsageInsertRow): Promise<void> {
    await this.client.insert({
      table: `${this.database}.promocode_usages`,
      values: [row],
      format: 'JSONEachRow',
    });
  }

  async findPromocodes(query: PromocodeQueryDto): Promise<PromocodesListResult> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;
    const offset = (page - 1) * pageSize;
    const sortBy = SORTABLE_COLUMNS[query.sortBy ?? 'created_at'] ?? 'created_at';
    const sortOrder = query.sortOrder === 'asc' ? 'ASC' : 'DESC';

    const havingConditions: string[] = [];
    const params: Record<string, string | number> = {};

    if (query.search) {
      havingConditions.push('(code ILIKE {search:String} OR description ILIKE {search:String})');
      params.search = `%${query.search}%`;
    }
    if (query.isActive !== undefined && query.isActive !== '') {
      havingConditions.push('is_active = {isActive:UInt8}');
      params.isActive = query.isActive === 'true' ? 1 : 0;
    }

    const havingClause =
      havingConditions.length > 0 ? `HAVING ${havingConditions.join(' AND ')}` : '';

    const baseQuery = `
      SELECT id,
        argMax(code, version) AS code, argMax(description, version) AS description,
        argMax(discount_type, version) AS discount_type,
        argMax(discount_value, version) AS discount_value,
        argMax(start_date, version) AS start_date, argMax(end_date, version) AS end_date,
        argMax(max_uses, version) AS max_uses, argMax(used_count, version) AS used_count,
        argMax(is_active, version) AS is_active, argMax(created_at, version) AS created_at,
        argMax(updated_at, version) AS updated_at
      FROM ${this.database}.promocodes GROUP BY id ${havingClause}
    `;

    const countResult = await this.client.query({
      query: `SELECT count() AS total FROM (${baseQuery})`,
      query_params: params,
      format: 'JSONEachRow',
    });
    const countRows = await countResult.json<{ total: string }>();
    const total = parseInt(countRows[0]?.total ?? '0', 10);

    const dataResult = await this.client.query({
      query: `${baseQuery} ORDER BY ${sortBy} ${sortOrder} LIMIT {limit:UInt32} OFFSET {offset:UInt32}`,
      query_params: { ...params, limit: pageSize, offset },
      format: 'JSONEachRow',
    });
    const rows = await dataResult.json<PromocodeRow>();

    return { rows, total };
  }

  async findPromocodeById(id: string): Promise<PromocodeRow | null> {
    const result = await this.client.query({
      query: `
        SELECT id,
          argMax(code, version) AS code, argMax(description, version) AS description,
          argMax(discount_type, version) AS discount_type,
          argMax(discount_value, version) AS discount_value,
          argMax(start_date, version) AS start_date, argMax(end_date, version) AS end_date,
          argMax(max_uses, version) AS max_uses, argMax(used_count, version) AS used_count,
          argMax(is_active, version) AS is_active, argMax(created_at, version) AS created_at,
          argMax(updated_at, version) AS updated_at
        FROM ${this.database}.promocodes WHERE id = {id:String} GROUP BY id LIMIT 1
      `,
      query_params: { id },
      format: 'JSONEachRow',
    });
    const rows = await result.json<PromocodeRow>();
    return rows[0] ?? null;
  }

  async getPromocodesStats(): Promise<{ total: number; active: number }> {
    const result = await this.client.query({
      query: `
        SELECT count() AS total, countIf(is_active = 1) AS active FROM (
          SELECT id, argMax(is_active, version) AS is_active
          FROM ${this.database}.promocodes GROUP BY id
        )
      `,
      format: 'JSONEachRow',
    });
    const rows = await result.json<{ total: string; active: string }>();
    return {
      total: parseInt(rows[0]?.total ?? '0', 10),
      active: parseInt(rows[0]?.active ?? '0', 10),
    };
  }

  async getUsageStats(): Promise<{
    totalUsages: number;
    totalDiscount: number;
    totalOrderAmount: number;
  }> {
    const result = await this.client.query({
      query: `
        SELECT count() AS total_usages, sum(discount_amount) AS total_discount,
          sum(order_amount) AS total_order_amount FROM ${this.database}.promocode_usages
      `,
      format: 'JSONEachRow',
    });
    const rows = await result.json<{
      total_usages: string;
      total_discount: string;
      total_order_amount: string;
    }>();
    return {
      totalUsages: parseInt(rows[0]?.total_usages ?? '0', 10),
      totalDiscount: parseFloat(rows[0]?.total_discount ?? '0'),
      totalOrderAmount: parseFloat(rows[0]?.total_order_amount ?? '0'),
    };
  }

  async getTopPromocodes(limit: number): Promise<
    Array<{ code: string; usage_count: number; total_discount: number }>
  > {
    const result = await this.client.query({
      query: `
        SELECT code, count() AS usage_count, sum(discount_amount) AS total_discount
        FROM ${this.database}.promocode_usages GROUP BY code
        ORDER BY usage_count DESC LIMIT {limit:UInt32}
      `,
      query_params: { limit },
      format: 'JSONEachRow',
    });
    return result.json();
  }

  async findUsages(query: UsageQueryDto): Promise<UsagesListResult> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;
    const offset = (page - 1) * pageSize;
    const sortOrder = query.sortOrder === 'asc' ? 'ASC' : 'DESC';
    const sortColumns: Record<string, string> = {
      used_at: 'used_at',
      code: 'code',
      order_amount: 'order_amount',
      discount_amount: 'discount_amount',
    };
    const sortBy = sortColumns[query.sortBy ?? 'used_at'] ?? 'used_at';

    const conditions: string[] = ['1 = 1'];
    const params: Record<string, string | number> = {};

    if (query.code) {
      conditions.push('code ILIKE {code:String}');
      params.code = `%${query.code}%`;
    }
    if (query.dateFrom) {
      conditions.push('used_at >= {dateFrom:DateTime}');
      params.dateFrom = query.dateFrom.replace('T', ' ').slice(0, 19);
    }
    if (query.dateTo) {
      conditions.push('used_at <= {dateTo:DateTime}');
      params.dateTo = query.dateTo.replace('T', ' ').slice(0, 19);
    }

    const whereClause = conditions.join(' AND ');

    const countResult = await this.client.query({
      query: `SELECT count() AS total FROM ${this.database}.promocode_usages WHERE ${whereClause}`,
      query_params: params,
      format: 'JSONEachRow',
    });
    const countRows = await countResult.json<{ total: string }>();
    const total = parseInt(countRows[0]?.total ?? '0', 10);

    const dataResult = await this.client.query({
      query: `
        SELECT id, promocode_id, code, order_amount, discount_amount, used_at
        FROM ${this.database}.promocode_usages WHERE ${whereClause}
        ORDER BY ${sortBy} ${sortOrder} LIMIT {limit:UInt32} OFFSET {offset:UInt32}
      `,
      query_params: { ...params, limit: pageSize, offset },
      format: 'JSONEachRow',
    });
    const rows = await dataResult.json<UsageInsertRow>();

    return { rows, total };
  }
}
