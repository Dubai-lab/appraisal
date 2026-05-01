/**
 * Notifications API Endpoints
 * Handles notification management API calls
 */

import api from '../axiosConfig';
import type { Notification, NotificationsListResponse, UnreadCountResponse, MarkAsReadRequest } from '../../types/notification.types';

const notificationsApi = {
  // Get all notifications for current user
  getAll: (params?: { skip?: number; take?: number }): Promise<NotificationsListResponse> =>
    api.get('/notifications', { params }).then((res) => res.data),

  // Get unread notification count
  getUnreadCount: (): Promise<UnreadCountResponse> =>
    api.get('/notifications/unread/count').then((res) => res.data),

  // Mark notification as read
  markAsRead: (id: string, payload: MarkAsReadRequest): Promise<Notification> =>
    api.patch(`/notifications/${id}/read`, payload).then((res) => res.data),

  // Mark all notifications as read
  markAllAsRead: (): Promise<{ message: string }> =>
    api.post('/notifications/mark-all-read', {}).then((res) => res.data),

  // Delete single notification
  delete: (id: string): Promise<{ message: string }> =>
    api.delete(`/notifications/${id}`).then((res) => res.data),

  // Delete all notifications
  deleteAll: (): Promise<{ message: string }> =>
    api.delete('/notifications').then((res) => res.data),
};

export default notificationsApi;
