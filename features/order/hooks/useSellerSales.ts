import { useMemo } from "react";
import { useSellerOrders } from "@/features/order/hooks/useSellerOrders";

export function useSellerSales() {
  const ordersQuery = useSellerOrders();

  const analytics = useMemo(() => {
    const orders = ordersQuery.data ?? [];

    const paidOrders = orders.filter((order) => order.paymentStatus === "PAID");

    const getOrderRevenue = (order: (typeof orders)[number]) =>
      order.items.reduce(
        (total, item) => total + Number(item.price) * item.quantity,
        0,
      );

    const totalRevenue = paidOrders.reduce(
      (total, order) => total + getOrderRevenue(order),
      0,
    );

    const productsSold = paidOrders.reduce(
      (total, order) =>
        total + order.items.reduce((sum, item) => sum + item.quantity, 0),
      0,
    );

    const customers = new Set(
      paidOrders.map((order) => order.phone).filter(Boolean),
    );

    const pendingOrders = orders.filter((order) =>
      order.items.some((item) => item.status === "PENDING"),
    ).length;

    const averageOrderValue =
      paidOrders.length > 0 ? totalRevenue / paidOrders.length : 0;

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const monthlyRevenue = Array.from({ length: 12 }, (_, month) => {
      return {
        month: new Date(currentYear, month).toLocaleDateString("en", {
          month: "short",
        }),
        value: paidOrders.reduce((total, order) => {
          const date = new Date(order.createdAt);

          if (date.getFullYear() === currentYear && date.getMonth() === month) {
            return total + getOrderRevenue(order);
          }

          return total;
        }, 0),
      };
    });

    const getMonthlyStats = (month: number, year: number) => {
      const monthlyOrders = orders.filter((order) => {
        const date = new Date(order.createdAt);

        return date.getFullYear() === year && date.getMonth() === month;
      });

      const monthlyPaidOrders = monthlyOrders.filter(
        (order) => order.paymentStatus === "PAID",
      );

      return {
        revenue: monthlyPaidOrders.reduce(
          (total, order) => total + getOrderRevenue(order),
          0,
        ),

        orders: monthlyOrders.length,

        products: monthlyPaidOrders.reduce(
          (total, order) =>
            total + order.items.reduce((sum, item) => sum + item.quantity, 0),
          0,
        ),

        customers: new Set(
          monthlyPaidOrders.map((order) => order.phone).filter(Boolean),
        ).size,
      };
    };

    const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    const currentStats = getMonthlyStats(currentMonth, currentYear);
    const previousStats = getMonthlyStats(previousMonth, previousYear);

    const getChange = (current: number, previous: number) => {
      if (previous === 0) {
        return current > 0 ? "+100%" : "0%";
      }

      const percentage = ((current - previous) / previous) * 100;

      return `${percentage > 0 ? "+" : ""}${Math.round(percentage)}%`;
    };

    const recentSales = orders
      .flatMap((order) =>
        order.items.map((item) => ({
          id: `${order.id}-${item.id}`,
          orderId: order.id,
          createdAt: order.createdAt,
          customer: order.recipientName,
          phone: order.phone,
          product: item.product,
          quantity: item.quantity,
          price: Number(item.price),
          status: item.status,
          paymentStatus: order.paymentStatus,
          paymentMethod: order.paymentMethod,
        })),
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5);

    return {
      totalRevenue,
      totalOrders: orders.length,
      productsSold,
      customers: customers.size,
      averageOrderValue,
      pendingOrders,
      monthlyRevenue,
      recentSales,

      changes: {
        revenue: getChange(currentStats.revenue, previousStats.revenue),
        orders: getChange(currentStats.orders, previousStats.orders),
        products: getChange(currentStats.products, previousStats.products),
        customers: getChange(currentStats.customers, previousStats.customers),
      },
    };
  }, [ordersQuery.data]);

  return {
    ...ordersQuery,
    analytics,
  };
}
