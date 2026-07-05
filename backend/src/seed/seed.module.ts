import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Promocode, PromocodeSchema } from '../promocodes/schemas/promocode.schema';
import { PromocodesModule } from '../promocodes/promocodes.module';
import { PromocodeSeedService } from './promocode-seed.service';

@Module({
  imports: [
    PromocodesModule,
    MongooseModule.forFeature([{ name: Promocode.name, schema: PromocodeSchema }]),
  ],
  providers: [PromocodeSeedService],
})
export class SeedModule {}
