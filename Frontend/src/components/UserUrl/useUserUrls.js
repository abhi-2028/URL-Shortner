import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getAllUserUrls } from '../../api/user.api.js';
import { PAGE_LIMIT } from './urlUtils.js';

export const useUserUrls = () => {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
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
  const pagination = query.data?.pagination || {
    page,
    limit: PAGE_LIMIT,
    total: urls.length,
    totalPages: 1,
  };

  useEffect(() => {
    if (page > pagination.totalPages) {
      setPage(pagination.totalPages);
    }
  }, [page, pagination.totalPages]);

  const hasActiveFilters = Boolean(debouncedSearch) || statusFilter !== 'all';

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('all');
    setSortBy('newest');
    setPage(1);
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
      setPage(1);
    },
    sortBy,
    setSortBy: (val) => {
      setSortBy(val);
      setPage(1);
    },
    page,
    setPage,
    hasActiveFilters,
    resetFilters,
  };
};
