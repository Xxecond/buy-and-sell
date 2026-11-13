import api from "@/lib/api";
export const createCategory = async (
  name: string,
  image?: File | null,
  parentId?: number | null,
) => {
  const formData = new FormData();
  formData.append("name", name);
  if (parentId !== undefined && parentId !== null) {
    formData.append("parentId", String(parentId));
  }
  if (image) {
    formData.append("image", image);
  }
  const response = await api.post("/api/categories", formData);
  return response.data;
};
export const updateCategory = async (
  id: number,
  name: string,
  image?: File | null,
  parentId?: number | null,
) => {
  const formData = new FormData();
  formData.append("name", name);
  if (parentId !== undefined && parentId !== null) {
    formData.append("parentId", String(parentId));
  }
  if (image) {
    formData.append("image", image);
  }
  const response = await api.patch(`/api/categories/${id}`, formData);
  return response.data;
};
export const deleteCategory = async (id: number) => {
  const response = await api.delete(`/api/categories/${id}`);
  return response.data;
};
