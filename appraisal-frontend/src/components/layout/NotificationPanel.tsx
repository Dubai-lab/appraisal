/**
 * NotificationPanel Component
 * Dropdown panel showing user notifications
 */

import React, { useState } from 'react';
import {
  useGetNotifications,
  useUnreadCount,
  useMarkAsRead,
  useDeleteNotification,
  useMarkAllAsRead,
} from '../../hooks/useNotifications';
import type { Notification } from '../../types/notification.types';
import styles from './notification-panel.module.css';

export const NotificationPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { data: notificationsData, isLoading: notificationsLoading } = useGetNotifications({
    skip: 0,
    take: 20,
  });
  const { data: unreadCountData } = useUnreadCount();
  const markAsReadMutation = useMarkAsRead();
  const deleteNotificationMutation = useDeleteNotification();
  const markAllAsReadMutation = useMarkAllAsRead();

  const notifications = notificationsData?.data || [];
  const unreadCount = unreadCountData?.unreadCount || 0;

  const handleMarkAsRead = (notificationId: string) => {
    markAsReadMutation.mutate({
      id: notificationId,
      payload: { isRead: true },
    });
  };

  const handleDelete = (notificationId: string) => {
    deleteNotificationMutation.mutate(notificationId);
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const getNotificationIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'cycle_activated':
        return '📅';
      case 'goals_submitted':
        return '🎯';
      case 'goals_approved':
        return '✅';
      case 'review_requested':
        return '⭐';
      case 'review_completed':
        return '🎉';
      case 'deadline_approaching':
        return '⏰';
      default:
        return '🔔';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'cycle_activated':
        return '#3b82f6';
      case 'goals_submitted':
        return '#f59e0b';
      case 'goals_approved':
        return '#10b981';
      case 'review_requested':
        return '#f5576c';
      case 'review_completed':
        return '#10b981';
      case 'deadline_approaching':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const formatTime = (date: string | Date | undefined) => {
    if (!date) return '';
    const notifDate = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - notifDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return notifDate.toLocaleDateString();
  };

  return (
    <div className={styles.notificationContainer}>
      <button
        className={styles.notificationBell}
        onClick={() => setIsOpen(!isOpen)}
        title="Notifications"
      >
        🔔
        {unreadCount > 0 && (
          <span className={styles.badge}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className={styles.notificationPanel}>
          <div className={styles.panelHeader}>
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button
                className={styles.markAllReadBtn}
                onClick={handleMarkAllAsRead}
                disabled={markAllAsReadMutation.isPending}
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className={styles.notificationsList}>
            {notificationsLoading ? (
              <div className={styles.empty}>Loading notifications...</div>
            ) : notifications.length === 0 ? (
              <div className={styles.empty}>No notifications yet</div>
            ) : (
              notifications.map((notif: Notification) => (
                <div
                  key={notif.id}
                  className={`${styles.notificationItem} ${!notif.isRead ? styles.unread : ''}`}
                >
                  <div
                    className={styles.notificationIcon}
                    style={{ backgroundColor: getNotificationColor(notif.type) }}
                  >
                    {getNotificationIcon(notif.type)}
                  </div>

                  <div className={styles.notificationContent}>
                    <div className={styles.notificationTitle}>
                      {notif.title || 'Notification'}
                    </div>
                    {notif.message && (
                      <div className={styles.notificationMessage}>
                        {notif.message}
                      </div>
                    )}
                    <div className={styles.notificationTime}>
                      {formatTime(notif.createdAt)}
                    </div>
                  </div>

                  <div className={styles.notificationActions}>
                    {!notif.isRead && (
                      <button
                        className={styles.markReadBtn}
                        onClick={() => handleMarkAsRead(notif.id)}
                        title="Mark as read"
                        disabled={markAsReadMutation.isPending}
                      >
                        ✓
                      </button>
                    )}
                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(notif.id)}
                      title="Delete"
                      disabled={deleteNotificationMutation.isPending}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className={styles.panelFooter}>
              <a href="/notifications" className={styles.viewAllLink}>
                View all notifications →
              </a>
            </div>
          )}
        </div>
      )}

      {/* Close panel when clicking outside */}
      {isOpen && (
        <div
          className={styles.overlay}
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default NotificationPanel;
