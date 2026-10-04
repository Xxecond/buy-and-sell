import api from "@/lib/api";

export const createCategory = async (name: string) => {
  const response = await api.post("/api/categories", {
    name,
  });

  return response.data;
};

export const updateCategory = async (id: number, name: string) => {
  const response = await api.patch(`/api/categories/${id}`, { name });

  return response.data;
};

export const deleteCategory = async (id: number) => {
  const response = await api.delete(`/api/categories/${id}`);

  return response.data;
};
