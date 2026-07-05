import { Inject, Injectable } from '@nestjs/common';
import { CACHE_CLIENT, ICacheClient } from '../redis/cache.client';

export const PROMOCODES_QUERY_CACHE_PREFIX = 'promocodes:query:';
export const ANALYTICS_QUERY_CACHE_PREFIX = 'analytics:';

@Injectable()
export class QueryCacheService {
  constructor(@Inject(CACHE_CLIENT) private readonly cache: ICacheClient) {}

  async invalidateAll(): Promise<void> {
    await Promise.all([
      this.invalidateByPrefix(PROMOCODES_QUERY_CACHE_PREFIX),
      this.invalidateByPrefix(ANALYTICS_QUERY_CACHE_PREFIX),
    ]);
  }

  private async invalidateByPrefix(prefix: string): Promise<void> {
    const keys = await this.cache.keys(`${prefix}*`);
    if (keys.length > 0) {
      await this.cache.del(...keys);
    }
  }
}
