import api from "@/lib/api";

export const getAdminOrders = async () => {
  const response = await api.get("/api/orders/admin");

  return response.data;
};
