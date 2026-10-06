"use client";

import {
  Bell,
  CheckCheck,
  CircleCheck,
  Clock3,
  CreditCard,
  Package,
  ShoppingBag,
  Store,
  UserCheck,
  XCircle,
} from "lucide-react";

import { useNotifications } from "@/contexts/notification/notificationContext";

const formatDate = (date: string) => {
  return new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getNotificationIcon = (type: string) => {
  switch (type) {
    case "ORDER_PLACED":
      return ShoppingBag;

    case "PAYMENT_CONFIRMED":
      return CreditCard;

    case "NEW_ORDER":
      return Package;

    case "ORDER_STATUS_CHANGED":
      return Clock3;

    case "PRODUCT_APPROVED":
      return CircleCheck;

    case "PRODUCT_REJECTED":
      return XCircle;

    case "SELLER_APPROVED":
      return UserCheck;

    case "SELLER_REJECTED":
      return XCircle;

    default:
      return Bell;
  }
};

const getNotificationIconStyle = (type: string) => {
  switch (type) {
    case "PAYMENT_CONFIRMED":
    case "PRODUCT_APPROVED":
    case "SELLER_APPROVED":
      return "bg-emerald-50 text-emerald-700";

    case "PRODUCT_REJECTED":
    case "SELLER_REJECTED":
      return "bg-red-50 text-red-600";

    case "NEW_ORDER":
      return "bg-blue-50 text-blue-700";

    case "ORDER_STATUS_CHANGED":
      return "bg-amber-50 text-amber-700";

    case "ORDER_PLACED":
      return "bg-violet-50 text-violet-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
};

export default function NotificationsPage() {
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } =
    useNotifications();

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto w-full max-w-5xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        {/* Header */}
        <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-emerald-100/60 blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100">
                <Bell size={27} strokeWidth={2} className="text-emerald-700" />
              </div>

              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Stay informed
                </p>

                <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Notifications
                </h1>

                <p className="mt-1 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                  Stay updated with your orders, payments, products and account
                  activity.
                </p>
              </div>
            </div>

            {unreadCount > 0 && (
              <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
                <span className="flex h-2 w-2 rounded-full bg-emerald-600" />
                {unreadCount}{" "}
                {unreadCount === 1
                  ? "unread notification"
                  : "unread notifications"}
              </div>
            )}
          </div>
        </section>

        {/* Notification Controls */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              Recent Activity
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your latest account and marketplace updates.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 sm:px-4 sm:text-sm"
            >
              <CheckCheck size={16} />
              <span className="hidden sm:inline">Mark all as read</span>
              <span className="sm:hidden">Mark all read</span>
            </button>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex gap-4">
                  <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-slate-100" />

                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="h-4 w-1/3 animate-pulse rounded bg-slate-100" />
                    <div className="h-3 w-4/5 animate-pulse rounded bg-slate-100" />
                    <div className="h-3 w-1/4 animate-pulse rounded bg-slate-100" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          /* Empty State */
          <section className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm sm:px-8 sm:py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
              <Bell size={36} className="text-emerald-600" />
            </div>

            <h2 className="mt-6 text-xl font-bold text-slate-900 sm:text-2xl">
              You&apos;re all caught up
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 sm:text-base">
              You don&apos;t have any notifications yet. Updates about your
              orders, payments and account activity will appear here.
            </p>
          </section>
        ) : (
          /* Notifications */
          <div className="space-y-3">
            {notifications.map((notification) => {
              const Icon = getNotificationIcon(notification.type);
              const iconStyle = getNotificationIconStyle(notification.type);

              return (
                <button
                  key={notification.id}
                  type="button"
                  onClick={() =>
                    !notification.isRead && markAsRead(notification.id)
                  }
                  className={`group w-full rounded-2xl border p-4 text-left shadow-sm transition duration-200 sm:p-5 ${
                    notification.isRead
                      ? "border-slate-100 bg-white hover:-translate-y-0.5 hover:border-emerald-100 hover:shadow-md"
                      : "border-emerald-100 bg-emerald-50/40 hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50 hover:shadow-md"
                  }`}
                >
                  <div className="flex gap-3 sm:gap-4">
                    {/* Icon */}
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
                    >
                      <Icon size={20} strokeWidth={2} />
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                        <div className="flex min-w-0 items-center gap-2">
                          <h2
                            className={`truncate text-sm sm:text-base ${
                              notification.isRead
                                ? "font-semibold text-slate-800"
                                : "font-bold text-slate-900"
                            }`}
                          >
                            {notification.title}
                          </h2>

                          {!notification.isRead && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                          )}
                        </div>

                        <span className="shrink-0 text-xs text-slate-400">
                          {formatDate(notification.createdAt)}
                        </span>
                      </div>

                      <p className="mt-1.5 text-sm leading-6 text-slate-600">
                        {notification.message}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        {!notification.isRead ? (
                          <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                            Unread
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-slate-400">
                            Read
                          </span>
                        )}

                        {!notification.isRead && (
                          <span className="text-xs font-semibold text-emerald-700 opacity-0 transition group-hover:opacity-100">
                            Tap to mark as read
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
