import api from "@/lib/api";
import { OrderData } from "../types";
import { AxiosError } from "axios";

export const createOrder = async (orderData: OrderData) => {
  try {
    const response = await api.post("/api/orders", orderData);
    console.log("response", response);

    return response.data;
  } catch (error: unknown) {
    console.log("CreateOrder error", error);
    if (error instanceof AxiosError) {
      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to place order"
      );
    }

    throw "Failed to place order";
  }
};
