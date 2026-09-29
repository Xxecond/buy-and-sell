import api from "@/lib/api";

export const getAllCategories = async () => {
  console.log("touched")

  const response = await api.get("/api/categories");
  return response.data;
};