import { z } from 'zod';

export const searchSchema = z.object({
  search: z
    .string()
    .trim()
    .max(100, 'Поисковый запрос не длиннее 100 символов')
    .refine((value) => value.length === 0 || value.length >= 2, {
      message: 'Введите минимум 2 символа для поиска',
    }),
});

export const analyticsCodeFilterSchema = z.object({
  code: z
    .string()
    .trim()
    .max(32, 'Код не длиннее 32 символов')
    .refine((value) => value.length === 0 || /^[A-Za-z0-9_-]+$/.test(value), {
      message: 'Код: только латиница, цифры, дефис и подчёркивание',
    }),
});
