import { useState } from 'react';
import { toast } from '../../../lib/toast';
import { searchSchema } from '../../../lib/validation/filtersSchema';

export function usePromocodesFilters(resetPage: () => void) {
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [isActiveFilter, setIsActiveFilter] = useState('');
  const [searchError, setSearchError] = useState('');

  const handleSearchInputChange = (value: string) => {
    setSearchInput(value);
    if (searchError) {
      setSearchError('');
    }
  };

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = searchSchema.safeParse({ search: searchInput });

    if (!result.success) {
      const message = result.error.errors[0]?.message ?? 'Некорректный поисковый запрос';
      setSearchError(message);
      toast.warning(message);
      return;
    }

    setSearchError('');
    setSearch(result.data.search);
    resetPage();
  };

  const handleActiveFilterChange = (value: string) => {
    setIsActiveFilter(value);
    resetPage();
  };

  return {
    search,
    searchInput,
    isActiveFilter,
    searchError,
    handleSearchInputChange,
    handleSearchSubmit,
    handleActiveFilterChange,
  };
}
