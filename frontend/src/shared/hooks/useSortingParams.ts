import type { SortingState } from '@tanstack/react-table';

export function useSortingParams(
  sorting: SortingState,
  fieldMap: Record<string, string>,
  defaultField: string,
) {
  const sortBy = sorting[0]?.id ? fieldMap[sorting[0].id] ?? defaultField : defaultField;
  const sortOrder = sorting[0]?.desc ? 'desc' as const : 'asc' as const;

  return { sortBy, sortOrder };
}
