import { z } from 'zod';
import { hasMaxTwoDecimals, parseLocalDate } from './utils';

const PROMOCODE_CODE_REGEX = /^[A-Z0-9][A-Z0-9_-]{2,31}$/;

const promocodeBaseSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, 'Код должен содержать от 3 до 32 символов')
    .max(32, 'Код не может быть длиннее 32 символов')
    .transform((value) => value.toUpperCase())
    .refine((value) => PROMOCODE_CODE_REGEX.test(value), {
      message: 'Код: латиница, цифры, дефис и подчёркивание (например, SUMMER_2025)',
    }),
  description: z
    .string()
    .trim()
    .max(255, 'Описание не может быть длиннее 255 символов')
    .optional()
    .transform((value) => value || undefined),
  discountType: z.enum(['percentage', 'fixed'], {
    errorMap: () => ({ message: 'Выберите тип скидки' }),
  }),
  discountValue: z.coerce
    .number({
      invalid_type_error: 'Укажите значение скидки',
    })
    .positive('Значение скидки должно быть больше 0'),
  startDate: z
    .string()
    .min(1, 'Укажите дату начала')
    .refine((value) => parseLocalDate(value) !== null, {
      message: 'Некорректная дата начала',
    }),
  endDate: z
    .string()
    .min(1, 'Укажите дату окончания')
    .refine((value) => parseLocalDate(value) !== null, {
      message: 'Некорректная дата окончания',
    }),
  maxUses: z.coerce
    .number({
      invalid_type_error: 'Укажите лимит использований',
    })
    .int('Лимит должен быть целым числом')
    .min(1, 'Минимум 1 использование')
    .max(1_000_000, 'Лимит не может превышать 1 000 000'),
  isActive: z.boolean(),
});

export type PromocodeFormValues = z.infer<typeof promocodeBaseSchema>;

interface PromocodeSchemaOptions {
  usedCount?: number;
  allowPastStartDate?: boolean;
}

export function createPromocodeSchema(options: PromocodeSchemaOptions = {}) {
  const { usedCount = 0, allowPastStartDate = false } = options;

  return promocodeBaseSchema
    .refine((data) => {
      const start = parseLocalDate(data.startDate);
      const end = parseLocalDate(data.endDate);
      return start !== null && end !== null && start < end;
    }, {
      message: 'Дата начала должна быть раньше даты окончания',
      path: ['endDate'],
    })
    .refine((data) => {
      const start = parseLocalDate(data.startDate);
      const end = parseLocalDate(data.endDate);
      if (!start || !end) return true;
      return end.getTime() - start.getTime() >= 60_000;
    }, {
      message: 'Период действия должен быть не менее 1 минуты',
      path: ['endDate'],
    })
    .refine(
      (data) => data.discountType !== 'percentage' || data.discountValue <= 100,
      { message: 'Процентная скидка не может превышать 100%', path: ['discountValue'] },
    )
    .refine(
      (data) => data.discountType !== 'fixed' || data.discountValue <= 10_000_000,
      { message: 'Фиксированная скидка не может превышать 10 000 000 ₽', path: ['discountValue'] },
    )
    .refine((data) => hasMaxTwoDecimals(data.discountValue), {
      message: 'Скидка: не более 2 знаков после запятой',
      path: ['discountValue'],
    })
    .refine((data) => data.maxUses >= usedCount, {
      message: `Лимит не может быть меньше уже использованных (${usedCount})`,
      path: ['maxUses'],
    })
    .refine((data) => {
      if (allowPastStartDate) return true;
      const start = parseLocalDate(data.startDate);
      if (!start) return true;
      return start.getTime() >= Date.now() - 60_000;
    }, {
      message: 'Дата начала не может быть в прошлом',
      path: ['startDate'],
    });
}

export const createPromocodeSchemaDefault = createPromocodeSchema();
export const editPromocodeSchema = (usedCount: number) =>
  createPromocodeSchema({ usedCount, allowPastStartDate: true });
