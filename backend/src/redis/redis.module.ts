import { Global, Module } from '@nestjs/common';
import { CACHE_CLIENT } from './cache.client';
import { RedisCacheClient } from './redis-cache.client';

@Global()
@Module({
  providers: [
    RedisCacheClient,
    {
      provide: CACHE_CLIENT,
      useExisting: RedisCacheClient,
    },
  ],
  exports: [CACHE_CLIENT],
})
export class RedisModule {}
