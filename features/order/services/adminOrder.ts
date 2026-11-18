import api from "@/lib/api";
import type { AdminOrder } from "../types";

export const getAdminOrders = async (): Promise<AdminOrder[]> => {
  const { data } = await api.get<AdminOrder[]>("/api/orders/admin");

  return data;
};
