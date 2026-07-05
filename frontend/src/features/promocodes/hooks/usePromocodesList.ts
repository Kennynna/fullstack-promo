import { useQuery } from '@tanstack/react-query';
import type { SortingState } from '@tanstack/react-table';
import { api } from '../../../api/client';
import { queryKeys } from '../../../lib/queryKeys';
import { getSortingParams } from '../../../shared/lib/getSortingParams';
import { PROMOCODES_SORT_FIELD_MAP } from '../constants';

interface UsePromocodesListParams {
  page: number;
  pageSize: number;
  sorting: SortingState;
  search: string;
  isActiveFilter: string;
}

export function usePromocodesList({
  page,
  pageSize,
  sorting,
  search,
  isActiveFilter,
}: UsePromocodesListParams) {
  const { sortBy, sortOrder } = getSortingParams(sorting, PROMOCODES_SORT_FIELD_MAP, 'created_at');

  const filters = {
    page,
    pageSize,
    sortBy,
    sortOrder,
    search,
    isActive: isActiveFilter,
  };

  const query = useQuery({
    queryKey: queryKeys.promocodes.list(filters),
    queryFn: () => api.getPromocodes(filters),
  });

  return {
    ...query,
    isTableLoading: query.isLoading || query.isFetching,
  };
}
