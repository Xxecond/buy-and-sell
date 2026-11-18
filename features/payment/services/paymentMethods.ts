import api from "@/lib/api";

export type PaymentNetwork = "MTN" | "TELECEL" | "AT";

export type PaymentMethod = {
  id: string;
  userId: string;
  network: PaymentNetwork;
  phone: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AddPaymentMethodPayload = {
  network: PaymentNetwork;
  phone: string;
  isDefault?: boolean;
};

export const getPaymentMethods = async (): Promise<PaymentMethod[]> => {
  try {
    const response = await api.get("/api/payment-methods");
    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to load payment methods."
    );
  }
};

export const addPaymentMethod = async (
  data: AddPaymentMethodPayload
): Promise<PaymentMethod> => {
  try {
    const response = await api.post("/api/payment-methods", data);
    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to add payment method."
    );
  }
};

export const setDefaultPaymentMethod = async (
  id: string
): Promise<PaymentMethod> => {
  try {
    const response = await api.patch(`/api/payment-methods/${id}/default`);
    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to update default payment method."
    );
  }
};

export const removePaymentMethod = async (
  id: string
): Promise<void> => {
  try {
    await api.delete(`/api/payment-methods/${id}`);
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to remove payment method."
    );
  }
};

