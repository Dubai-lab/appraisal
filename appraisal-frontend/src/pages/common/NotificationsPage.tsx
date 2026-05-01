/**
 * NotificationsPage.tsx
 * Notifications and alerts page
 */

import React from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import styles from './common.module.css';

interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  icon: string;
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'success',
    title: 'Self-Assessment Submitted',
    message: 'Your self-assessment for Q4 2024 has been successfully submitted.',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    read: true,
    icon: '✓',
  },
  {
    id: '2',
    type: 'info',
    title: 'Manager Review Available',
    message: 'Your manager has completed your performance review. Check it now.',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    read: false,
    icon: '👔',
  },
  {
    id: '3',
    type: 'warning',
    title: 'Review Deadline Approaching',
    message: 'Please complete your peer reviews by December 20th.',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    read: true,
    icon: '⏰',
  },
  {
    id: '4',
    type: 'info',
    title: 'New Cycle Activated',
    message: 'A new appraisal cycle "Q4 2024" has been activated.',
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    read: true,
    icon: '📅',
  },
  {
    id: '5',
    type: 'success',
    title: 'Goal Achievement',
    message: 'Congratulations! You achieved one of your quarterly goals.',
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    read: true,
    icon: '🎯',
  },
];

const getTypeColor = (
  type: 'info' | 'success' | 'warning' | 'error'
): 'primary' | 'success' | 'warning' | 'error' => {
  const colorMap: Record<string, 'primary' | 'success' | 'warning' | 'error'> = {
    info: 'primary',
    success: 'success',
    warning: 'warning',
    error: 'error',
  };
  return colorMap[type] || 'primary';
};

export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = React.useState(mockNotifications);
  const [filter, setFilter] = React.useState<'all' | 'unread'>('all');

  const filteredNotifications =
    filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <Layout
      pageTitle="Notifications"
      pageDescription={`You have ${unreadCount} unread notifications`}
    >
      <div className={styles.notificationsContainer}>
        {/* Filter and Actions */}
        <div className={styles.filterBar}>
          <div className={styles.filterButtons}>
            <button
              className={`${styles.filterButton} ${filter === 'all' ? styles.active : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({notifications.length})
            </button>
            <button
              className={`${styles.filterButton} ${filter === 'unread' ? styles.active : ''}`}
              onClick={() => setFilter('unread')}
            >
              Unread ({unreadCount})
            </button>
          </div>
          {unreadCount > 0 && (
            <button className={styles.markAllButton} onClick={markAllAsRead}>
              Mark all as read
            </button>
          )}
        </div>

        {/* Notifications List */}
        {filteredNotifications.length > 0 ? (
          <div className={styles.notificationsList}>
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`${styles.notificationItem} ${!notification.read ? styles.unread : ''}`}
              >
                <div className={styles.notificationIcon}>{notification.icon}</div>

                <div className={styles.notificationContent}>
                  <div className={styles.notificationHeader}>
                    <h4 className={styles.notificationTitle}>{notification.title}</h4>
                    <Badge variant={getTypeColor(notification.type)} size="sm">
                      {notification.type.toUpperCase()}
                    </Badge>
                  </div>
                  <p className={styles.notificationMessage}>{notification.message}</p>
                  <div className={styles.notificationFooter}>
                    <span className={styles.notificationTime}>
                      {formatTime(notification.timestamp)}
                    </span>
                    {!notification.read && (
                      <button
                        className={styles.readButton}
                        onClick={() => markAsRead(notification.id)}
                      >
                        Mark as read
                      </button>
                    )}
                    <button
                      className={styles.deleteButton}
                      onClick={() => deleteNotification(notification.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Card variant="flat" className={styles.emptyState}>
            <CardBody>
              <div className={styles.emptyContent}>
                <div className={styles.emptyIcon}>🔔</div>
                <h3 className={styles.emptyTitle}>No notifications</h3>
                <p className={styles.emptyMessage}>
                  {filter === 'unread'
                    ? 'You have read all your notifications!'
                    : 'You have no notifications yet.'}
                </p>
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </Layout>
  );
};
