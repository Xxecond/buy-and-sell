"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Package,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getMyOrders } from "@/features/order/services/order";
type OrderItem = {
  id: number;
  productId: number;
  quantity: number;
  price: number | string;
  product?: {
    id: number;
    title: string;
    imageUrl: string;
  };
};
type Order = {
  id: number;
  totalPrice: number | string;
  status: string;
  recipientName: string;
  phone: string;
  address: string;
  city?: string;
  region?: string;
  createdAt: string;
  items: OrderItem[];
};
const getStatusDetails = (status: string) => {
  switch (status.toUpperCase()) {
    case "PENDING":
      return {
        label: "Pending",
        icon: Clock,
        className: "bg-amber-50 text-amber-700",
      };
    case "PROCESSING":
      return {
        label: "Processing",
        icon: Package,
        className: "bg-blue-50 text-blue-700",
      };
    case "SHIPPED":
      return {
        label: "Shipped",
        icon: Truck,
        className: "bg-purple-50 text-purple-700",
      };
    case "DELIVERED":
      return {
        label: "Delivered",
        icon: CheckCircle2,
        className: "bg-emerald-50 text-emerald-700",
      };
    case "CANCELLED":
      return {
        label: "Cancelled",
        icon: XCircle,
        className: "bg-red-50 text-red-700",
      };
    default:
      return {
        label: status,
        icon: Clock,
        className: "bg-slate-100 text-slate-600",
      };
  }
};
export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const loadOrders = async () => {
      try {
        setError("");
        const data = await getMyOrders();
        setOrders(data);
      } catch (err: unknown) {
        console.error("Failed to load orders:", err);
        const error = err as {
          response?: {
            data?: {
              message?: string;
              error?: string;
            };
          };
        };
        setError(
          error.response?.data?.message ??
            error.response?.data?.error ??
            "We couldn't load your orders.",
        );
      } finally {
        setLoading(false);
      }
    };
    loadOrders();
  }, []);
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Shopping activity
              </p>
              <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900">
                My Orders
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                View and track your recent purchases.
              </p>
            </div>
            <Button
              asChild
              className="w-fit rounded-xl bg-emerald-700 hover:bg-emerald-800"
            >
              <Link href="/shop/products">
                Continue Shopping
                <ShoppingBag className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-48 animate-pulse rounded-2xl bg-white shadow-sm"
              />
            ))}
          </div>
        )}
        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
            <XCircle className="mx-auto h-8 w-8 text-red-500" />
            <h2 className="mt-3 font-bold text-red-800">
              Unable to load orders
            </h2>
            <p className="mt-1 text-sm text-red-600">{error}</p>
            <Button
              onClick={() => window.location.reload()}
              variant="outline"
              className="mt-4 rounded-xl"
            >
              Try Again
            </Button>
          </div>
        )}
        {/* Empty */}
        {!loading && !error && orders.length === 0 && (
          <div className="rounded-3xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
              <ShoppingBag className="h-7 w-7 text-emerald-700" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-slate-900">
              No orders yet
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              You haven't placed an order yet. Explore our products and find
              something you like.
            </p>
            <Button
              asChild
              className="mt-6 rounded-xl bg-emerald-700 hover:bg-emerald-800"
            >
              <Link href="/shop/products">
                Start Shopping
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        )}
        {/* Orders */}
        {!loading && !error && orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order) => {
              const status = getStatusDetails(order.status);
              const StatusIcon = status.icon;
              const itemCount = order.items.reduce(
                (total, item) => total + item.quantity,
                0,
              );
              return (
                <div
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* Order header */}
                  <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="font-bold text-slate-900">
                          Order #{order.id}
                        </h2>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                        >
                          <StatusIcon className="h-3.5 w-3.5" />
                          {status.label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        Placed{" "}
                        {new Date(order.createdAt).toLocaleDateString("en-GH", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-xs text-slate-400">Total</p>
                      <p className="text-lg font-black text-slate-900">
                        ₵
                        {Number(order.totalPrice).toLocaleString("en-GH", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                  </div>
                  {/* Products */}
                  <div className="p-5">
                    <div className="space-y-4">
                      {order.items.slice(0, 3).map((item) => (
                        <div key={item.id} className="flex items-center gap-4">
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                            {item.product?.imageUrl ? (
                              <img
                                src={item.product.imageUrl}
                                alt={item.product.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <Package className="h-6 w-6 text-slate-300" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-800">
                              {item.product?.title ??
                                `Product #${item.productId}`}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Quantity: {item.quantity}
                            </p>
                          </div>
                          <p className="text-sm font-bold text-slate-800">
                            ₵
                            {Number(item.price).toLocaleString("en-GH", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </p>
                        </div>
                      ))}
                    </div>
                    {order.items.length > 3 && (
                      <p className="mt-4 text-xs font-medium text-slate-400">
                        + {order.items.length - 3} more{" "}
                        {order.items.length - 3 === 1 ? "item" : "items"}
                      </p>
                    )}
                    {/* Footer */}
                    <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-slate-400">
                        {itemCount} {itemCount === 1 ? "item" : "items"} in this
                        order
                      </p>
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="rounded-xl"
                      >
                        <Link href={`/orders/${order.id}`}>
                          View Order
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
