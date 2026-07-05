import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { DiscountType } from '../promocode.types';

@Schema({ timestamps: true, collection: 'promocodes' })
export class Promocode {
  @Prop({ type: String, required: true, unique: true, uppercase: true, trim: true })
  code!: string;

  @Prop({ type: String, default: '' })
  description!: string;

  @Prop({ type: String, required: true, enum: DiscountType })
  discountType!: DiscountType;

  @Prop({ type: Number, required: true, min: 0 })
  discountValue!: number;

  @Prop({ type: Date, required: true })
  startDate!: Date;

  @Prop({ type: Date, required: true })
  endDate!: Date;

  @Prop({ type: Number, required: true, min: 1 })
  maxUses!: number;

  @Prop({ type: Number, default: 0, min: 0 })
  usedCount!: number;

  @Prop({ type: Boolean, default: true })
  isActive!: boolean;
}

export type PromocodeDocument = Promocode & Document & {
  createdAt: Date;
  updatedAt: Date;
};

export const PromocodeSchema = SchemaFactory.createForClass(Promocode);

PromocodeSchema.index({ isActive: 1 });
PromocodeSchema.index({ createdAt: -1 });
