import api from "@/lib/api";
import { AxiosError } from "axios";

export interface ContactMessagePayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactMessage extends ContactMessagePayload {
  id: number;
  status: "NEW" | "READ" | "REPLIED";
  createdAt: string;
}

export const submitContactMessage = async (
  payload: ContactMessagePayload,
): Promise<ContactMessage> => {
  try {
    const response = await api.post("/api/contact", payload);

    return response.data?.message ?? response.data?.data ?? response.data;
  } catch (error: unknown) {
    console.error("Submit contact message error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Unable to send your message right now.";
    }

    throw "Unable to send your message right now.";
  }
};

export const getContactMessages = async (): Promise<ContactMessage[]> => {
  try {
    const response = await api.get("/api/contact");

    return response.data?.messages ?? response.data?.data ?? response.data ?? [];
  } catch (error: unknown) {
    console.error("Get contact messages error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed to load contact messages.";
    }

    throw "Failed to load contact messages.";
  }
};
