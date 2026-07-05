import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../api/client';
import { queryKeys } from '../../../lib/queryKeys';
import { toast } from '../../../lib/toast';
import type { PromocodeFormValues } from '../../../lib/validation/promocodeSchema';

interface UsePromocodesMutationsParams {
  onModalSettled: () => void;
  onDeactivateSettled: () => void;
}

export function usePromocodesMutations({
  onModalSettled,
  onDeactivateSettled,
}: UsePromocodesMutationsParams) {
  const queryClient = useQueryClient();

  const invalidatePromocodesData = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.promocodes.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
  };

  const createMutation = useMutation({
    mutationFn: api.createPromocode,
    meta: { successMessage: 'Промокод успешно создан' },
    onSuccess: invalidatePromocodesData,
    onSettled: onModalSettled,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: PromocodeFormValues }) =>
      api.updatePromocode(id, values),
    meta: { successMessage: 'Промокод успешно обновлён' },
    onSuccess: invalidatePromocodesData,
    onSettled: onModalSettled,
  });

  const deleteMutation = useMutation({
    mutationFn: api.deletePromocode,
    meta: { successMessage: 'Промокод деактивирован' },
    onSuccess: invalidatePromocodesData,
    onSettled: onDeactivateSettled,
  });

  const applyMutation = useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) =>
      api.applyPromocode(id, amount),
    onSuccess: (result) => {
      invalidatePromocodesData();
      queryClient.invalidateQueries({ queryKey: queryKeys.usages.all });
      toast.success(`Промокод успешно применён. Скидка: ${result.discountAmount.toFixed(2)} ₽`);
    },
    onSettled: onModalSettled,
  });

  const isMutating =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending ||
    applyMutation.isPending;

  return {
    createMutation,
    updateMutation,
    deleteMutation,
    applyMutation,
    isMutating,
  };
}
