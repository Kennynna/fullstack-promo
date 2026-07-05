import { z } from 'zod';
import type { Promocode } from '../../types';
import { hasMaxTwoDecimals } from './utils';

export const applyPromocodeSchema = z.object({
  orderAmount: z.coerce
    .number({
      invalid_type_error: 'Укажите сумму заказа',
    })
    .positive('Сумма заказа должна быть больше 0')
    .max(99_999_999.99, 'Сумма заказа слишком большая')
    .refine((value) => hasMaxTwoDecimals(value), {
      message: 'Сумма: не более 2 знаков после запятой',
    }),
});

export type ApplyPromocodeFormValues = z.infer<typeof applyPromocodeSchema>;

export function createApplyPromocodeSchema(promocode: Promocode) {
  return applyPromocodeSchema.superRefine((data, context) => {
    if (promocode.discountType === 'fixed' && data.orderAmount <= promocode.discountValue) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Сумма заказа должна быть больше скидки (${promocode.discountValue} ₽)`,
        path: ['orderAmount'],
      });
    }

    if (
      promocode.discountType === 'percentage' &&
      data.orderAmount * (promocode.discountValue / 100) < 0.01
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Сумма заказа слишком мала для применения этой скидки',
        path: ['orderAmount'],
      });
    }
  });
}
