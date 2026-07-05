import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PromocodeCommandService } from '../promocodes/services/promocode-command.service';
import { Promocode, PromocodeDocument } from '../promocodes/schemas/promocode.schema';
import { DiscountType } from '../promocodes/promocode.types';

@Injectable()
export class PromocodeSeedService implements OnModuleInit {
  private readonly logger = new Logger(PromocodeSeedService.name);

  constructor(
    @InjectModel(Promocode.name) private readonly promocodeModel: Model<PromocodeDocument>,
    private readonly commandService: PromocodeCommandService,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.promocodeModel.countDocuments();
    if (count > 0) {
      this.logger.log('Sample data already exists, skipping seed');
      return;
    }

    this.logger.log('Seeding sample promocodes...');

    const now = new Date();
    const inMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const inTwoMonths = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);

    const samples = [
      {
        code: 'WELCOME10',
        description: 'Скидка 10% для новых клиентов',
        discountType: DiscountType.PERCENTAGE,
        discountValue: 10,
        startDate: now.toISOString(),
        endDate: inTwoMonths.toISOString(),
        maxUses: 100,
      },
      {
        code: 'SUMMER500',
        description: 'Фиксированная скидка 500 ₽',
        discountType: DiscountType.FIXED,
        discountValue: 500,
        startDate: now.toISOString(),
        endDate: inMonth.toISOString(),
        maxUses: 50,
      },
      {
        code: 'VIP25',
        description: 'VIP-скидка 25%',
        discountType: DiscountType.PERCENTAGE,
        discountValue: 25,
        startDate: now.toISOString(),
        endDate: inTwoMonths.toISOString(),
        maxUses: 20,
        isActive: true,
      },
      {
        code: 'OLDCODE',
        description: 'Неактивный промокод для демо фильтра',
        discountType: DiscountType.PERCENTAGE,
        discountValue: 15,
        startDate: now.toISOString(),
        endDate: inMonth.toISOString(),
        maxUses: 10,
        isActive: false,
      },
    ];

    for (const sample of samples) {
      await this.commandService.create(sample);
    }

    this.logger.log(`Seeded ${samples.length} promocodes`);
  }
}
