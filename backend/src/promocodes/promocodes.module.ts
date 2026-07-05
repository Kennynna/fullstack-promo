import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Promocode, PromocodeSchema } from './schemas/promocode.schema';
import { PromocodesCommandController } from './commands/promocodes-command.controller';
import { PromocodesQueryController } from './queries/promocodes-query.controller';
import { PromocodeCommandService } from './services/promocode-command.service';
import { PromocodeQueryService } from './services/promocode-query.service';
import { PromocodeSyncService } from './services/promocode-sync.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Promocode.name, schema: PromocodeSchema }]),
  ],
  controllers: [PromocodesCommandController, PromocodesQueryController],
  providers: [PromocodeCommandService, PromocodeQueryService, PromocodeSyncService],
  exports: [PromocodeCommandService, PromocodeSyncService],
})
export class PromocodesModule {}
