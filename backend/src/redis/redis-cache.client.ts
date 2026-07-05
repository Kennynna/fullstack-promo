import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { ICacheClient } from './cache.client';

@Injectable()
export class RedisCacheClient implements ICacheClient {
  private readonly redis: Redis;

  constructor(config: ConfigService) {
    this.redis = new Redis({
      host: config.get('REDIS_HOST', 'localhost'),
      port: parseInt(config.get('REDIS_PORT', '6379'), 10),
      maxRetriesPerRequest: 3,
    });
  }

  get(key: string): Promise<string | null> {
    return this.redis.get(key);
  }

  async setex(key: string, ttlSeconds: number, value: string): Promise<void> {
    await this.redis.setex(key, ttlSeconds, value);
  }

  keys(pattern: string): Promise<string[]> {
    return this.redis.keys(pattern);
  }

  del(...keys: string[]): Promise<number> {
    if (keys.length === 0) return Promise.resolve(0);
    return this.redis.del(...keys);
  }
}
