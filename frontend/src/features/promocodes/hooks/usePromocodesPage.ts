import { DEFAULT_PROMOCODES_SORTING } from '../constants';
import { usePromocodesColumns } from './usePromocodesColumns';
import { usePromocodesFilters } from './usePromocodesFilters';
import { usePromocodesList } from './usePromocodesList';
import { usePromocodesModals } from './usePromocodesModals';
import { usePromocodesMutations } from './usePromocodesMutations';
import { useTableState } from '../../../shared/hooks/useTableState';

export function usePromocodesPage() {
  const table = useTableState([...DEFAULT_PROMOCODES_SORTING]);
  const modals = usePromocodesModals();
  const filters = usePromocodesFilters(table.resetPage);

  const { data, isTableLoading } = usePromocodesList({
    page: table.page,
    pageSize: table.pageSize,
    sorting: table.sorting,
    search: filters.search,
    isActiveFilter: filters.isActiveFilter,
  });

  const mutations = usePromocodesMutations({
    onModalSettled: modals.closeModal,
    onDeactivateSettled: modals.closeDeactivateConfirm,
  });

  const isPageBusy = mutations.isMutating || isTableLoading;

  const columns = usePromocodesColumns({
    isPageBusy,
    onEdit: modals.openEditModal,
    onApply: modals.openApplyModal,
    onDeactivate: modals.openDeactivateConfirm,
  });

  return {
    table,
    modals,
    filters,
    mutations,
    columns,
    data,
    isTableLoading,
    isPageBusy,
  };
}
