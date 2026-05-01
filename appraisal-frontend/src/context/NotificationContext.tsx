/**
 * Notification Context
 * Manages toast notifications globally
 */

import React, { createContext, useContext, useCallback, useState } from 'react';
import type { ToastNotification, NotificationType } from '../types/notification.types';

interface NotificationContextType {
  notifications: ToastNotification[];
  addNotification: (message: string, type?: NotificationType, duration?: number) => void;
  removeNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<ToastNotification[]>([]);

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((notif) => notif.id !== id));
  };

  const addNotification = useCallback(
    (message: string, type: NotificationType = 'info', duration = 5000) => {
      const id = Math.random().toString(36).substring(2, 11);
      const notification: ToastNotification = { id, message, type, duration };

      setNotifications((prev) => [...prev, notification]);

      if (duration > 0) {
        setTimeout(() => {
          removeNotification(id);
        }, duration);
      }
    },
    [],
  );

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, removeNotification: (id) => removeNotification(id) }}>
      {children}
    </NotificationContext.Provider>
  );
};

// Note: This file exports both a component and a hook which is needed for context
// eslint-disable-next-line react-refresh/only-export-components
export const useNotificationContext = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationContext must be used within NotificationProvider');
  }
  return context;
};
