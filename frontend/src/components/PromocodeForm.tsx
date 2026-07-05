import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Promocode } from '../types';
import {
  createPromocodeSchema,
  editPromocodeSchema,
  type PromocodeFormValues,
} from '../lib/validation/promocodeSchema';
import { apiDatetimeToLocal, formatLocalDatetime, inputClassName } from '../lib/validation/utils';
import { FormField } from './FormField';
import { LoadingButton } from './LoadingButton';

interface PromocodeFormProps {
  initial?: Promocode | null;
  onSubmit: (values: PromocodeFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function PromocodeForm({ initial, onSubmit, onCancel, isSubmitting }: PromocodeFormProps) {
  const schema = useMemo(
    () => (initial ? editPromocodeSchema(initial.usedCount) : createPromocodeSchema()),
    [initial],
  );

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<PromocodeFormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      code: initial?.code ?? '',
      description: initial?.description ?? '',
      discountType: initial?.discountType ?? 'percentage',
      discountValue: initial?.discountValue ?? 10,
      startDate: apiDatetimeToLocal(initial?.startDate) || formatLocalDatetime(),
      endDate:
        apiDatetimeToLocal(initial?.endDate) ||
        formatLocalDatetime(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
      maxUses: initial?.maxUses ?? 100,
      isActive: initial?.isActive ?? true,
    },
  });

  const discountType = watch('discountType');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <fieldset disabled={isSubmitting} className="space-y-4 disabled:opacity-70">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Код"
          hint="3–32 символа: A-Z, 0-9, дефис, подчёркивание"
          error={errors.code?.message}
        >
          <input
            {...register('code')}
            placeholder="SUMMER_2025"
            aria-invalid={Boolean(errors.code)}
            className={inputClassName(Boolean(errors.code))}
          />
        </FormField>

        <FormField label="Описание" error={errors.description?.message}>
          <input
            {...register('description')}
            placeholder="Летняя акция"
            aria-invalid={Boolean(errors.description)}
            className={inputClassName(Boolean(errors.description))}
          />
        </FormField>

        <FormField label="Тип скидки" error={errors.discountType?.message}>
          <select
            {...register('discountType')}
            aria-invalid={Boolean(errors.discountType)}
            className={inputClassName(Boolean(errors.discountType))}
          >
            <option value="percentage">Процент</option>
            <option value="fixed">Фиксированная сумма</option>
          </select>
        </FormField>

        <FormField
          label={discountType === 'percentage' ? 'Процент (%)' : 'Сумма (₽)'}
          hint={discountType === 'percentage' ? 'От 0.01% до 100%' : 'Не более 10 000 000 ₽'}
          error={errors.discountValue?.message}
        >
          <input
            type="number"
            step="0.01"
            min="0"
            {...register('discountValue')}
            aria-invalid={Boolean(errors.discountValue)}
            className={inputClassName(Boolean(errors.discountValue))}
          />
        </FormField>

        <FormField label="Дата начала" error={errors.startDate?.message}>
          <input
            type="datetime-local"
            {...register('startDate')}
            aria-invalid={Boolean(errors.startDate)}
            className={inputClassName(Boolean(errors.startDate))}
          />
        </FormField>

        <FormField label="Дата окончания" error={errors.endDate?.message}>
          <input
            type="datetime-local"
            {...register('endDate')}
            aria-invalid={Boolean(errors.endDate)}
            className={inputClassName(Boolean(errors.endDate))}
          />
        </FormField>

        <FormField
          label="Лимит использований"
          hint={initial ? `Уже использовано: ${initial.usedCount}` : 'От 1 до 1 000 000'}
          error={errors.maxUses?.message}
        >
          <input
            type="number"
            min="1"
            {...register('maxUses')}
            aria-invalid={Boolean(errors.maxUses)}
            className={inputClassName(Boolean(errors.maxUses))}
          />
        </FormField>

        <div className="flex items-end">
          <label className="flex items-center gap-2 text-sm text-gray-70">
            <input type="checkbox" {...register('isActive')} className="rounded" />
            Активен
          </label>
        </div>
      </div>
      </fieldset>

      <div className="flex justify-end gap-2 pt-2">
        <LoadingButton variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Отмена
        </LoadingButton>
        <LoadingButton
          type="submit"
          variant="primary"
          loading={isSubmitting}
          loadingText="Сохранение..."
        >
          {initial ? 'Сохранить' : 'Создать'}
        </LoadingButton>
      </div>
    </form>
  );
}

export type { PromocodeFormValues };
