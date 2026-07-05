import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { CommonModule } from './common/common.module';
import { PromocodesModule } from './promocodes/promocodes.module';
import { ClickhouseModule } from './clickhouse/clickhouse.module';
import { RedisModule } from './redis/redis.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { SeedModule } from './seed/seed.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get('MONGODB_URI') || 'mongodb://localhost:27017/promocodes',
      }),
    }),
    CommonModule,
    ClickhouseModule,
    RedisModule,
    PromocodesModule,
    AnalyticsModule,
    SeedModule,
  ],
})
export class AppModule {}
