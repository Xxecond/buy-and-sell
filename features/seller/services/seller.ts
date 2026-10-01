import api from "@/lib/api";

export type SellerRequestStatus = "PENDING" | "APPROVED" | "REJECTED";

export const getSellerRequests = async (status?: SellerRequestStatus) => {
  const response = await api.get("/api/seller/requests", {
    params: status ? { status } : undefined,
  });

  return response.data;
};

export const updateSellerRequest = async (
  requestId: number,
  status: "APPROVED" | "REJECTED",
) => {
  const response = await api.patch(`/api/seller/requests/${requestId}`, {
    status,
  });

  return response.data;
};
