/**
 * useNotification Hook
 * Custom hook to access notification context
 */

import { useCallback } from 'react';
import { useNotificationContext } from '../context/NotificationContext';

type NotificationType = 'success' | 'error' | 'warning' | 'info';

interface UseNotificationReturn {
  notifications: any[];
  addNotification: (message: string, type: NotificationType, duration?: number) => void;
  removeNotification: (id: string) => void;
}

export const useNotification = (): UseNotificationReturn => {
  const context = useNotificationContext();

  const addNotification = useCallback(
    (message: string, type: NotificationType = 'info', duration = 3000) => {
      // Convert between component and context notification types
      const contextType = (type === 'success' || type === 'error' || type === 'warning' || type === 'info') ? type : 'info';
      context.addNotification(message, contextType, duration);
    },
    [context],
  );

  const removeNotification = useCallback(
    (id: string) => {
      context.removeNotification(id);
    },
    [context],
  );

  return { notifications: context.notifications, addNotification, removeNotification };
};
