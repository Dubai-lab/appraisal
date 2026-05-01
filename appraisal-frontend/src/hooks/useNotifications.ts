/**
 * useNotifications Hook
 * Custom hook for managing user notifications with polling
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import notificationsApi from '../api/endpoints/notifications';
import type { MarkAsReadRequest } from '../types/notification.types';

/**
 * Get all notifications for the user
 */
export const useGetNotifications = (params?: { skip?: number; take?: number }) => {
  return useQuery({
    queryKey: ['notifications', params],
    queryFn: () => notificationsApi.getAll(params),
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 10000, // Data is stale after 10 seconds
  });
};

/**
 * Get unread notification count
 */
export const useUnreadCount = () => {
  return useQuery({
    queryKey: ['notifications', 'unread', 'count'],
    queryFn: () => notificationsApi.getUnreadCount(),
    refetchInterval: 15000, // Refetch every 15 seconds for real-time feel
    staleTime: 5000,
  });
};

/**
 * Mark notification as read
 */
export const useMarkAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: MarkAsReadRequest }) =>
      notificationsApi.markAsRead(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread', 'count'] });
    },
  });
};

/**
 * Mark all notifications as read
 */
export const useMarkAllAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationsApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread', 'count'] });
    },
  });
};

/**
 * Delete notification
 */
export const useDeleteNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread', 'count'] });
    },
  });
};

/**
 * Delete all notifications
 */
export const useDeleteAllNotifications = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationsApi.deleteAll(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread', 'count'] });
    },
  });
};
