/**
 * Notification TypeScript Types
 */

export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  userId: string;
  relatedEntityId?: string;
  relatedEntityType?: string;
  actionUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationsListResponse {
  data: Notification[];
  total: number;
  skip: number;
  take: number;
}

export interface UnreadCountResponse {
  unreadCount: number;
}

export interface MarkAsReadRequest {
  isRead: boolean;
}

export interface ToastNotification {
  id: string;
  message: string;
  type: NotificationType;
  duration?: number;
}
