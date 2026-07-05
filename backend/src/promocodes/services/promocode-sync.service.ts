import { Injectable, Inject } from '@nestjs/common';
import { PromocodeDocument as MongoPromocode } from '../schemas/promocode.schema';
import { PromocodeRow } from '../promocode.types';
import {
  CLICKHOUSE_REPOSITORY,
  IClickHouseRepository,
} from '../../clickhouse/clickhouse.repository';

@Injectable()
export class PromocodeSyncService {
  constructor(
    @Inject(CLICKHOUSE_REPOSITORY) private readonly clickhouse: IClickHouseRepository,
  ) {}

  async syncPromocode(doc: MongoPromocode): Promise<void> {
    const version = Date.now();
    const row = this.toClickhouseRow(doc, version);
    await this.clickhouse.insertPromocode(row);
  }

  async syncUsage(data: {
    id: string;
    promocodeId: string;
    code: string;
    orderAmount: number;
    discountAmount: number;
    usedAt: Date;
  }): Promise<void> {
    await this.clickhouse.insertUsage({
      id: data.id,
      promocode_id: data.promocodeId,
      code: data.code,
      order_amount: data.orderAmount,
      discount_amount: data.discountAmount,
      used_at: this.formatDate(data.usedAt),
    });
  }

  private toClickhouseRow(doc: MongoPromocode, version: number): PromocodeRow {
    return {
      id: doc._id.toString(),
      code: doc.code,
      description: doc.description || '',
      discount_type: doc.discountType,
      discount_value: doc.discountValue,
      start_date: this.formatDate(doc.startDate),
      end_date: this.formatDate(doc.endDate),
      max_uses: doc.maxUses,
      used_count: doc.usedCount,
      is_active: doc.isActive ? 1 : 0,
      created_at: this.formatDate(doc.createdAt),
      updated_at: this.formatDate(doc.updatedAt),
      version,
    };
  }

  private formatDate(date: Date): string {
    return date.toISOString().replace('T', ' ').slice(0, 19);
  }
}
