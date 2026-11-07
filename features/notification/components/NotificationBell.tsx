"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  Bell,
  CheckCheck,
  CreditCard,
  Package,
  ShoppingBag,
  Store,
  UserPlus,
  RefreshCw,
} from "lucide-react";

import { useNotifications } from "@/contexts/notification/notificationContext";

const formatNotificationTime = (date: string) => {
  const notificationDate = new Date(date);
  const now = new Date();

  const difference = Math.max(0, now.getTime() - notificationDate.getTime());

  const minutes = Math.floor(difference / (1000 * 60));

  if (minutes < 1) return "Just now";

  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);

  if (days < 7) return `${days}d ago`;

  return notificationDate.toLocaleDateString();
};

const getNotificationIcon = (type: string) => {
  switch (type) {
    case "PAYMENT_CONFIRMED":
      return CreditCard;

    case "ORDER_PLACED":
    case "NEW_ORDER":
    case "ORDER_STATUS_CHANGED":
      return Package;

    case "SELLER_APPROVED":
    case "SELLER_REJECTED":
    case "SELLER_REQUESTED":
      return Store;

    case "PRODUCT_APPROVED":
    case "PRODUCT_REJECTED":
    case "PRODUCT_PENDING_APPROVAL":
      return ShoppingBag;

    case "PRODUCT_REVISION_PENDING_APPROVAL":
      return RefreshCw;

    case "NEW_USER_REGISTERED":
      return UserPlus;

    default:
      return Bell;
  }
};

export default function NotificationBell() {
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } =
    useNotifications();

  const [open, setOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleNotificationClick = async (id: number, isRead: boolean) => {
    if (!isRead) {
      await markAsRead(id);
    }

    setOpen(false);
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  const previewNotifications = notifications.slice(0, 8);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 hover:text-emerald-700"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell size={22} strokeWidth={1.8} />

        {unreadCount > 0 && (
          <span className="absolute right-0 top-0 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[350px] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
            <div>
              <h3 className="font-semibold text-gray-900">Notifications</h3>

              {unreadCount > 0 ? (
                <p className="mt-0.5 text-xs text-gray-500">
                  {unreadCount} unread
                </p>
              ) : (
                <p className="mt-0.5 text-xs text-gray-500">
                  You&apos;re all caught up
                </p>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 transition hover:text-emerald-800"
              >
                <CheckCheck size={15} />
                Mark all read
              </button>
            )}
          </div>

          {/* Notification list */}
          <div className="max-h-[400px] overflow-y-auto">
            {loading ? (
              <div className="space-y-3 px-4 py-6">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="animate-pulse">
                    <div className="h-4 w-2/3 rounded bg-gray-200" />
                    <div className="mt-2 h-3 w-full rounded bg-gray-100" />
                    <div className="mt-2 h-3 w-1/4 rounded bg-gray-100" />
                  </div>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <Bell size={30} className="mx-auto text-gray-300" />

                <p className="mt-3 font-medium text-gray-900">
                  No notifications
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  You&apos;re all caught up.
                </p>
              </div>
            ) : (
              previewNotifications.map((notification) => {
                const Icon = getNotificationIcon(notification.type);

                return (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() =>
                      handleNotificationClick(
                        notification.id,
                        notification.isRead,
                      )
                    }
                    className={`w-full border-b border-gray-100 px-4 py-3 text-left transition hover:bg-gray-50 ${
                      !notification.isRead ? "bg-emerald-50/50" : "bg-white"
                    }`}
                  >
                    <div className="flex gap-3">
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                          notification.isRead
                            ? "bg-gray-100 text-gray-500"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        <Icon size={17} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start gap-2">
                          <p className="text-sm font-semibold text-gray-900">
                            {notification.title}
                          </p>

                          {!notification.isRead && (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                          )}
                        </div>

                        <p className="mt-1 line-clamp-2 text-sm leading-5 text-gray-600">
                          {notification.message}
                        </p>

                        <p className="mt-1.5 text-xs text-gray-400">
                          {formatNotificationTime(notification.createdAt)}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="border-t border-gray-200 p-3 text-center">
              <Link
                href="/dashboard/notifications"
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-emerald-700 transition hover:text-emerald-800 hover:underline"
              >
                View all notifications
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
