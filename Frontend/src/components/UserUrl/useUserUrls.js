import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getAllUserUrls } from '../../api/user.api.js';
import { MAX_PAGE, PAGE_LIMIT } from './urlUtils.js';

export const useUserUrls = () => {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPageState] = useState(1);

  const setPage = (nextPage) => {
    const numeric = Number(nextPage) || 1;
    setPageState(Math.min(MAX_PAGE, Math.max(1, numeric)));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      setDebouncedSearch((prev) => {
        if (prev !== trimmed) {
          setPageState(1);
        }
        return trimmed;
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const query = useQuery({
    queryKey: [
      'userUrls',
      { search: debouncedSearch, status: statusFilter, sort: sortBy, page, limit: PAGE_LIMIT },
    ],
    queryFn: () =>
      getAllUserUrls({
        search: debouncedSearch,
        status: statusFilter,
        sort: sortBy,
        page,
        limit: PAGE_LIMIT,
      }),
    placeholderData: keepPreviousData,
    refetchInterval: 30000,
    staleTime: 0,
  });

  const urls = query.data?.urls || [];
  const rawTotalPages = Number(query.data?.pagination?.totalPages) || 1;
  const pagination = {
    page: Number(query.data?.pagination?.page) || page,
    limit: Number(query.data?.pagination?.limit) || PAGE_LIMIT,
    total:
      typeof query.data?.pagination?.total === 'number'
        ? query.data.pagination.total
        : urls.length,
    totalPages: Math.max(1, rawTotalPages),
  };

  useEffect(() => {
    if (!query.isPlaceholderData && !query.isLoading && page > pagination.totalPages) {
      setPageState(pagination.totalPages);
    }
  }, [page, pagination.totalPages, query.isPlaceholderData, query.isLoading]);

  const hasActiveFilters = Boolean(debouncedSearch) || statusFilter !== 'all';

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('all');
    setSortBy('newest');
    setPageState(1);
  };

  return {
    ...query,
    urls,
    pagination,
    searchInput,
    setSearchInput,
    debouncedSearch,
    statusFilter,
    setStatusFilter: (val) => {
      setStatusFilter(val);
      setPageState(1);
    },
    sortBy,
    setSortBy: (val) => {
      setSortBy(val);
      setPageState(1);
    },
    page,
    setPage,
    hasActiveFilters,
    resetFilters,
  };
};
