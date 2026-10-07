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
const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined,
);
export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const refreshNotifications = useCallback(async () => {
    if (!user) {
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
  }, [user]);
  const markAsRead = async (notificationId: number) => {
    if (!user) return;
    const notification = notifications.find(
      (item) => item.id === notificationId,
    );
    if (!notification || notification.isRead) {
      return;
    }
    try {
      const updatedNotification = await markNotificationAsRead(notificationId);
      setNotifications((current) =>
        current.map((item) =>
          item.id === notificationId ? updatedNotification : item,
        ),
      );
      setUnreadCount((current) => (current > 0 ? current - 1 : 0));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };
  const markAllAsRead = async () => {
    if (!user || unreadCount === 0) return;
    try {
      await markAllNotificationsAsRead();
      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          isRead: true,
        })),
      );
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };
  useEffect(() => {
    if (authLoading) {
      return;
    }
    refreshNotifications();
  }, [authLoading, refreshNotifications]);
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
