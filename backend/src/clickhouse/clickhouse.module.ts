import { Global, Module } from '@nestjs/common';
import { CLICKHOUSE_REPOSITORY } from './clickhouse.repository';
import { RealClickHouseRepository } from './real-clickhouse.repository';

@Global()
@Module({
  providers: [
    RealClickHouseRepository,
    {
      provide: CLICKHOUSE_REPOSITORY,
      useExisting: RealClickHouseRepository,
    },
  ],
  exports: [CLICKHOUSE_REPOSITORY],
})
export class ClickhouseModule {}
