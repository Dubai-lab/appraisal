import React from 'react';
import { useNotification } from '../../hooks/useNotification';
import styles from './toast.module.css';

interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export const Toast: React.FC = () => {
  const { notifications } = useNotification();

  if (notifications.length === 0) return null;

  return (
    <div className={styles.toastContainer}>
      {(notifications as Notification[]).map((notification) => (
        <div
          key={notification.id}
          className={`${styles.toast} ${styles[`toast-${notification.type}`]}`}
        >
          <div className={styles.toastIcon}>
            {notification.type === 'success' && '✓'}
            {notification.type === 'error' && '✕'}
            {notification.type === 'info' && 'ℹ'}
            {notification.type === 'warning' && '⚠'}
          </div>
          <div className={styles.toastMessage}>{notification.message}</div>
        </div>
      ))}
    </div>
  );
};
