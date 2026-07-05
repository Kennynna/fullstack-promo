import { useState } from 'react';
import type { SortingState } from '@tanstack/react-table';

export function useTableState(defaultSorting: SortingState) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sorting, setSorting] = useState<SortingState>(defaultSorting);

  const onSortingChange = (next: SortingState) => {
    setSorting(next);
    setPage(1);
  };

  const onPageSizeChange = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const resetPage = () => setPage(1);

  return {
    page,
    pageSize,
    sorting,
    setPage,
    onSortingChange,
    onPageSizeChange,
    resetPage,
  };
}
