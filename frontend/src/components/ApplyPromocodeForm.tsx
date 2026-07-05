import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Promocode } from '../types';
import {
  createApplyPromocodeSchema,
  type ApplyPromocodeFormValues,
} from '../lib/validation/applyPromocodeSchema';
import { inputClassName } from '../lib/validation/utils';
import { FormField } from './FormField';
import { LoadingButton } from './LoadingButton';

interface ApplyPromocodeFormProps {
  promocode: Promocode;
  onSubmit: (values: ApplyPromocodeFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function ApplyPromocodeForm({
  promocode,
  onSubmit,
  onCancel,
  isSubmitting,
}: ApplyPromocodeFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ApplyPromocodeFormValues>({
    resolver: zodResolver(createApplyPromocodeSchema(promocode)),
    mode: 'onTouched',
    defaultValues: {
      orderAmount: undefined,
    },
  });

  const discountHint =
    promocode.discountType === 'percentage'
      ? `Скидка: ${promocode.discountValue}% от суммы заказа`
      : `Фиксированная скидка: ${promocode.discountValue} ₽`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <p className="text-sm text-gray-60">
        Симуляция применения промокода к заказу. Запись уйдёт в MongoDB и реплицируется в ClickHouse.
      </p>

      <fieldset disabled={isSubmitting} className="space-y-4 disabled:opacity-70">
        <FormField
          label="Сумма заказа (₽)"
          hint={discountHint}
          error={errors.orderAmount?.message}
        >
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="1000.00"
            aria-invalid={Boolean(errors.orderAmount)}
            {...register('orderAmount')}
            className={inputClassName(Boolean(errors.orderAmount))}
          />
        </FormField>
      </fieldset>

      <div className="flex justify-end gap-2">
        <LoadingButton variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Отмена
        </LoadingButton>
        <LoadingButton
          type="submit"
          variant="primary"
          loading={isSubmitting}
          loadingText="Применение..."
        >
          Применить
        </LoadingButton>
      </div>
    </form>
  );
}
