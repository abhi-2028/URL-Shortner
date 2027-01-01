import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteShortUrl, toggleShortUrlStatus, updateShortUrl } from '../../api/shortUrl.api.js';
import { getFriendlyApiError } from '../../utils/urlValidation.js';

export const useUrlMutations = ({ onItemUpdated, onItemDeleted } = {}) => {
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const queryClient = useQueryClient();

  const showToast = (message, type = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => toggleShortUrlStatus(id, isActive),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
      if (data?.url) onItemUpdated?.(data.url);
      showToast(variables.isActive ? 'Short link resumed.' : 'Short link paused.');
    },
    onError: (err) => {
      showToast(getFriendlyApiError(err, 'Could not update link status.'), 'error');
    },
  });

  const editMutation = useMutation({
    mutationFn: ({ id, updates }) => updateShortUrl(id, updates),
    onSuccess: (data) => {
      setEditingItem(null);
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
      if (data?.url) onItemUpdated?.(data.url);
      showToast('Short link updated.');
    },
    onError: (err) => {
      showToast(getFriendlyApiError(err, 'Could not update short link.'), 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteShortUrl,
    onSuccess: (_data, deletedId) => {
      setDeletingItem(null);
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
      onItemDeleted?.(deletedId);
      showToast('Short link deleted.');
    },
    onError: (err) => {
      showToast(getFriendlyApiError(err, 'Could not delete short link.'), 'error');
    },
  });

  return {
    editingItem,
    setEditingItem,
    deletingItem,
    setDeletingItem,
    toast,
    showToast,
    dismissToast: () => setToast(null),
    toggleMutation,
    editMutation,
    deleteMutation,
  };
};
