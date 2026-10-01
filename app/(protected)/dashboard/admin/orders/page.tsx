"use client";

import { useEffect, useState } from "react";
import { getAdminOrders } from "@/features/order/services/adminOrder";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await getAdminOrders();

        setOrders(data);
      } catch (error) {
        console.error("Failed to load admin orders:", error);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  if (loading) {
    return (
      <main className="p-6">
        <p>Loading orders...</p>
      </main>
    );
  }

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Orders</h1>

      {orders.length === 0 ? (
        <p className="mt-6 text-gray-500">No orders found.</p>
      ) : (
        <div className="mt-6 space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl border p-5">
              <div className="flex justify-between">
                <div>
                  <h2 className="font-semibold">Order #{order.id}</h2>

                  <p className="text-sm text-gray-500">
                    Buyer: {order.buyer?.name}
                  </p>

                  <p className="text-sm text-gray-500">{order.buyer?.email}</p>
                </div>

                <div className="text-right">
                  <p>
                    Payment:{" "}
                    <span className="font-medium">{order.paymentStatus}</span>
                  </p>

                  <p>
                    Order: <span className="font-medium">{order.status}</span>
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t pt-4">
                <p className="font-medium">Delivery</p>

                <p className="text-sm text-gray-500">{order.recipientName}</p>

                <p className="text-sm text-gray-500">{order.phone}</p>

                <p className="text-sm text-gray-500">{order.address}</p>

                <p className="text-sm text-gray-500">
                  {order.city}, {order.region}
                </p>
              </div>

              <div className="mt-5 border-t pt-4">
                <p className="font-medium">Products</p>

                <div className="mt-3 space-y-3">
                  {order.items?.map((item: any) => (
                    <div key={item.id} className="flex justify-between">
                      <div>
                        <p>{item.product?.title}</p>

                        <p className="text-sm text-gray-500">
                          Seller: {item.product?.seller?.name}
                        </p>

                        <p className="text-sm text-gray-500">
                          Quantity: {item.quantity}
                        </p>

                        <p className="text-sm text-gray-500">
                          Item status: {item.status}
                        </p>
                      </div>

                      <p>
                        GH₵ {(Number(item.price) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t pt-4 text-right">
                <p className="font-semibold">
                  Total: GH₵ {Number(order.totalPrice).toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
