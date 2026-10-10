"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import {
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  Notification,
} from "@/features/notification/services/notification";

import { useAuth } from "@/contexts/auth/authContext";

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  refreshNotifications: () => Promise<void>;
  markAsRead: (notificationId: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
}

const NotificationContext = createContext<
  NotificationContextType | undefined
>(undefined);

export function NotificationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user, loading: authLoading } = useAuth();

  // Depend on the stable user ID instead of the entire user object.
  const userId = user?.id;

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  /**
   * Fetch notifications and unread notification count.
   */
  const refreshNotifications = useCallback(async () => {
    if (!userId) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const [notificationData, unreadData] = await Promise.all([
        getNotifications(),
        getUnreadNotificationCount(),
      ]);

      setNotifications(notificationData);
      setUnreadCount(unreadData);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  /**
   * Fetch notifications when authentication finishes
   * or when the authenticated user changes.
   */
  useEffect(() => {
    if (authLoading) {
      return;
    }

    void refreshNotifications();
  }, [authLoading, refreshNotifications]);

  /**
   * Mark an individual notification as read.
   */
  const markAsRead = async (notificationId: number) => {
    if (!userId) {
      return;
    }

    const notification = notifications.find(
      (item) => item.id === notificationId,
    );

    if (!notification || notification.isRead) {
      return;
    }

    try {
      const updatedNotification =
        await markNotificationAsRead(notificationId);

      setNotifications((currentNotifications) =>
        currentNotifications.map((item) =>
          item.id === notificationId
            ? updatedNotification
            : item,
        ),
      );

      setUnreadCount((currentCount) =>
        currentCount > 0 ? currentCount - 1 : 0,
      );
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  /**
   * Mark every notification as read.
   */
  const markAllAsRead = async () => {
    if (!userId || unreadCount === 0) {
      return;
    }

    try {
      await markAllNotificationsAsRead();

      setNotifications((currentNotifications) =>
        currentNotifications.map((notification) => ({
          ...notification,
          isRead: true,
        })),
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        refreshNotifications,
        markAsRead,
        markAllAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationProvider",
    );
  }

  return context;
}