import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { Promocode, PromocodeDocument } from '../schemas/promocode.schema';
import {
  ApplyPromocodeDto,
  CreatePromocodeDto,
  UpdatePromocodeDto,
} from '../dto/promocode.dto';
import { PromocodeSyncService } from './promocode-sync.service';
import { DiscountType } from '../promocode.types';
import { QueryCacheService } from '../../common/query-cache.service';

@Injectable()
export class PromocodeCommandService {
  constructor(
    @InjectModel(Promocode.name) private readonly promocodeModel: Model<PromocodeDocument>,
    private readonly syncService: PromocodeSyncService,
    private readonly queryCache: QueryCacheService,
  ) {}

  private throwDuplicateCodeError(code: string): never {
    throw new ConflictException(
      `Название промокода ${code} уже существует, выбирете другое`,
    );
  }

  async create(dto: CreatePromocodeDto): Promise<PromocodeDocument> {
    this.validateDates(dto.startDate, dto.endDate);
    this.validateDiscount(dto.discountType, dto.discountValue);

    const code = dto.code.toUpperCase().trim();
    const existing = await this.promocodeModel.findOne({ code });
    if (existing) {
      this.throwDuplicateCodeError(code);
    }

    const doc = await this.promocodeModel.create({
      ...dto,
      code,
      description: dto.description ?? '',
      startDate: this.parseDate(dto.startDate),
      endDate: this.parseDate(dto.endDate),
      isActive: dto.isActive ?? true,
      usedCount: 0,
    });

    await this.syncService.syncPromocode(doc);
    await this.queryCache.invalidateAll();

    return doc;
  }

  async update(id: string, dto: UpdatePromocodeDto): Promise<PromocodeDocument> {
    const doc = await this.promocodeModel.findById(id);
    if (!doc) {
      throw new NotFoundException(`Promocode ${id} not found`);
    }

    if (dto.startDate && dto.endDate) {
      this.validateDates(dto.startDate, dto.endDate);
    } else if (dto.startDate) {
      this.validateDates(dto.startDate, doc.endDate.toISOString());
    } else if (dto.endDate) {
      this.validateDates(doc.startDate.toISOString(), dto.endDate);
    }

    if (dto.discountType !== undefined || dto.discountValue !== undefined) {
      this.validateDiscount(
        dto.discountType ?? doc.discountType,
        dto.discountValue ?? doc.discountValue,
      );
    }

    if (dto.code) {
      const code = dto.code.toUpperCase().trim();
      const existing = await this.promocodeModel.findOne({ code, _id: { $ne: id } });
      if (existing) {
        this.throwDuplicateCodeError(code);
      }
      doc.code = code;
    }

    if (dto.description !== undefined) doc.description = dto.description;
    if (dto.discountType !== undefined) doc.discountType = dto.discountType;
    if (dto.discountValue !== undefined) doc.discountValue = dto.discountValue;
    if (dto.startDate !== undefined) doc.startDate = this.parseDate(dto.startDate);
    if (dto.endDate !== undefined) doc.endDate = this.parseDate(dto.endDate);
    if (dto.maxUses !== undefined) doc.maxUses = dto.maxUses;
    if (dto.isActive !== undefined) doc.isActive = dto.isActive;

    await doc.save();
    await this.syncService.syncPromocode(doc);
    await this.queryCache.invalidateAll();

    return doc;
  }

  async remove(id: string): Promise<void> {
    const doc = await this.promocodeModel.findById(id);
    if (!doc) {
      throw new NotFoundException(`Promocode ${id} not found`);
    }

    doc.isActive = false;
    await doc.save();
    await this.syncService.syncPromocode(doc);
    await this.queryCache.invalidateAll();
  }

  async apply(id: string, dto: ApplyPromocodeDto): Promise<{ discountAmount: number }> {
    const doc = await this.promocodeModel.findById(id);
    if (!doc) {
      throw new NotFoundException(`Promocode ${id} not found`);
    }

    const now = new Date();
    if (!doc.isActive) {
      throw new BadRequestException('Promocode is inactive');
    }
    if (now < doc.startDate || now > doc.endDate) {
      throw new BadRequestException('Promocode is not valid for current date');
    }
    if (doc.usedCount >= doc.maxUses) {
      throw new BadRequestException('Promocode usage limit reached');
    }

    const discountAmount = this.calculateDiscount(
      doc.discountType,
      doc.discountValue,
      dto.orderAmount,
    );

    doc.usedCount += 1;
    await doc.save();

    await this.syncService.syncPromocode(doc);
    await this.syncService.syncUsage({
      id: uuidv4(),
      promocodeId: doc._id.toString(),
      code: doc.code,
      orderAmount: dto.orderAmount,
      discountAmount,
      usedAt: now,
    });
    await this.queryCache.invalidateAll();

    return { discountAmount };
  }

  private calculateDiscount(
    type: DiscountType,
    value: number,
    orderAmount: number,
  ): number {
    if (type === DiscountType.PERCENTAGE) {
      return Math.round((orderAmount * value) / 100 * 100) / 100;
    }
    return Math.min(value, orderAmount);
  }

  private parseDate(value: string): Date {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date: ${value}`);
    }
    return date;
  }

  private validateDates(start: string, end: string): void {
    if (new Date(start) >= new Date(end)) {
      throw new BadRequestException('startDate must be before endDate');
    }
  }

  private validateDiscount(type: DiscountType, value: number): void {
    if (type === DiscountType.PERCENTAGE && value > 100) {
      throw new BadRequestException('Percentage discount cannot exceed 100');
    }
  }

}
