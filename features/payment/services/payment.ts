import api from "@/lib/api";

export type InitializePaymentResponse = {
  authorizationUrl: string;
  accessCode: string;
  reference: string;
};

export type VerifyPaymentResponse = {
  status: string;
  reference: string;
  amount: number;
  paidAt: string | null;
};

export const initializePayment = async (
  orderId: number,
): Promise<InitializePaymentResponse> => {
  const response = await api.post(`/api/payments/mock/${orderId}/initialize`);

  return response.data;
};

export const verifyPayment = async (
  reference: string,
): Promise<VerifyPaymentResponse> => {
  const response = await api.get(
    `/api/payments/mock/verify/${encodeURIComponent(reference)}`,
  );

  return response.data;
};

export const initializeMockPayment = async (orderId: number) => {
  const response = await api.post(`/api/payments/mock/${orderId}/initialize`);

  return response.data;
};

export const verifyMockPayment = async (reference: string) => {
  const response = await api.get(`/api/payments/mock/verify/${reference}`);

  return response.data;
};
