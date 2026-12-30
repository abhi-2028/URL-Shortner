import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteShortUrl, toggleShortUrlStatus, updateShortUrl } from '../../api/shortUrl.api.js';

export const useUrlMutations = () => {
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

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => toggleShortUrlStatus(id, isActive),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
      showToast(variables.isActive ? 'Short link resumed.' : 'Short link paused.');
    },
    onError: (err) => {
      showToast(err.message || 'Could not update link status.', 'error');
    },
  });

  const editMutation = useMutation({
    mutationFn: ({ id, updates }) => updateShortUrl(id, updates),
    onSuccess: () => {
      setEditingItem(null);
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
      showToast('Short link updated.');
    },
    onError: (err) => {
      showToast(err.message || 'Could not update short link.', 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteShortUrl,
    onSuccess: () => {
      setDeletingItem(null);
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
      showToast('Short link deleted.');
    },
    onError: (err) => {
      showToast(err.message || 'Could not delete short link.', 'error');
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
