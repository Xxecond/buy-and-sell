import api from "@/lib/api";
export type InitializePaymentResponse = {
  authorizationUrl: string;
  accessCode: string;
  reference: string;
};
export type VerifyPaymentResponse = {
  paid: boolean;
  payment?: unknown;
  status?: string;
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
export const initializeMockPayment = async (
  orderId: number,
): Promise<InitializePaymentResponse> => {
  const response = await api.post(`/api/payments/mock/${orderId}/initialize`);
  return response.data;
};
export const verifyMockPayment = async (
  reference: string,
): Promise<VerifyPaymentResponse> => {
  const response = await api.get(
    `/api/payments/mock/verify/${encodeURIComponent(reference)}`,
  );
  return response.data;
};
