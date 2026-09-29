"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getSellerOrders,
  updateSellerOrderItemStatus,
} from "@/features/order/services/order";

type OrderItemStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

type SellerOrderItem = {
  id: number;
  quantity: number;
  price: string | number;
  status: OrderItemStatus;
  product: {
    id: number;
    title: string;
    imageUrl: string;
  };
};

type SellerOrder = {
  id: number;
  recipientName: string;
  phone: string;
  address: string;
  city?: string | null;
  region?: string | null;
  createdAt: string;
  items: SellerOrderItem[];
};

const statusLabels: Record<OrderItemStatus, string> = {
  PENDING: "Pending",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingItem, setUpdatingItem] = useState<number | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getSellerOrders();
      setOrders(data);
    } catch (error: any) {
      setError(
        error?.response?.data?.message ||
          "Failed to load seller orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (
    itemId: number,
    status: OrderItemStatus
  ) => {
    try {
      setUpdatingItem(itemId);

      await updateSellerOrderItemStatus(itemId, status);

      await fetchOrders();
    } catch (error: any) {
      alert(
        error?.response?.data?.message ||
          "Failed to update order status."
      );
    } finally {
      setUpdatingItem(null);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-6xl">
          <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
          <div className="mt-6 space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-48 animate-pulse rounded-2xl bg-white shadow-sm"
              />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <h2 className="font-semibold text-red-700">
              Something went wrong
            </h2>

            <p className="mt-2 text-sm text-red-600">
              {error}
            </p>

            <button
              onClick={fetchOrders}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white"
            >
              Try again
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/dashboard/seller"
              className="text-sm text-slate-500 hover:text-slate-900"
            >
              ← Seller Dashboard
            </Link>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Orders
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage orders containing your products.
            </p>
          </div>

          <div className="rounded-xl bg-white px-4 py-3 shadow-sm">
            <p className="text-xs text-slate-500">
              Orders
            </p>

            <p className="text-xl font-bold text-slate-900">
              {orders.length}
            </p>
          </div>
        </div>

        {/* Empty state */}
        {orders.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <h2 className="text-lg font-semibold text-slate-900">
              No orders yet
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Orders containing your products will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {orders.map((order) => (
              <section
                key={order.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                {/* Order header */}
                <div className="border-b border-slate-200 p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-sm text-slate-500">
                        Order #{order.id}
                      </p>

                      <h2 className="mt-1 text-lg font-semibold text-slate-900">
                        {order.recipientName}
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        {new Date(
                          order.createdAt
                        ).toLocaleDateString("en-GH", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="text-sm text-slate-600">
                      <p>{order.phone}</p>

                      <p className="mt-1">
                        {order.address}
                      </p>

                      {(order.city || order.region) && (
                        <p className="mt-1">
                          {[order.city, order.region]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Seller items */}
                <div className="divide-y divide-slate-100">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.title}
                          className="h-20 w-20 rounded-xl object-cover"
                        />

                        <div>
                          <h3 className="font-medium text-slate-900">
                            {item.product.title}
                          </h3>

                          <p className="mt-1 text-sm text-slate-500">
                            Quantity: {item.quantity}
                          </p>

                          <p className="mt-1 text-sm font-medium text-slate-700">
                            ₵
                            {(
                              Number(item.price) *
                              item.quantity
                            ).toLocaleString("en-GH", {
                              minimumFractionDigits: 2,
                            })}
                          </p>
                        </div>
                      </div>

                      {/* Status */}
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-slate-500">
                          Status
                        </span>

                        <select
                          value={item.status}
                          disabled={updatingItem === item.id}
                          onChange={(e) =>
                            handleStatusChange(
                              item.id,
                              e.target.value as OrderItemStatus
                            )
                          }
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-slate-500"
                        >
                          {(
                            Object.keys(
                              statusLabels
                            ) as OrderItemStatus[]
                          ).map((status) => (
                            <option
                              key={status}
                              value={status}
                            >
                              {statusLabels[status]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}