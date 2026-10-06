import api from "@/lib/api";

export interface Notification {
  id: number;
  userId: number;
  type:
    | "ORDER_PLACED"
    | "PAYMENT_CONFIRMED"
    | "NEW_ORDER"
    | "ORDER_STATUS_CHANGED"
    | "PRODUCT_APPROVED"
    | "PRODUCT_REJECTED"
    | "SELLER_APPROVED"
    | "SELLER_REJECTED"
    | "GENERAL";
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export const getNotifications = async (): Promise<Notification[]> => {
  const response = await api.get("/api/notifications");

  return response.data;
};

export const getUnreadNotificationCount = async (): Promise<number> => {
  const response = await api.get("/api/notifications/unread-count");

  return response.data.count;
};

export const markNotificationAsRead = async (
  notificationId: number,
): Promise<Notification> => {
  const response = await api.patch(`/api/notifications/${notificationId}/read`);

  return response.data;
};

export const markAllNotificationsAsRead = async () => {
  const response = await api.patch("/api/notifications/read-all");

  return response.data;
};
