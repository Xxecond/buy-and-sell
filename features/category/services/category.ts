import api from "@/lib/api";
import {
  normalizeCategoryTree,
  type CategoryNode,
} from "@/features/category/types";

export type CategoryPayload = {
  name: string;
  parentId: number | null;
  image?: File | null;
};

export const getAllCategories = async (): Promise<CategoryNode[]> => {
  const { data } = await api.get("/api/categories");
  return normalizeCategoryTree(data);
};

// Keep existing exports for compatibility.
export const getCategoryTree = getAllCategories;

export const getMainCategories = async (): Promise<CategoryNode[]> => {
  const categories = await getAllCategories();

  return categories.filter((category) => category.parentId == null);
};

export const getCategoryById = async (id: number) => {
  const { data } = await api.get(`/api/categories/${id}`);
  return data;
};

export const createCategory = async ({
  name,
  parentId,
  image,
}: CategoryPayload) => {
  const formData = new FormData();

  formData.append("name", name);
  formData.append("parentId", parentId === null ? "" : String(parentId));

  if (image) {
    formData.append("image", image);
  }

  const { data } = await api.post("/api/categories", formData);

  return data;
};

export const updateCategory = async (
  id: number,
  { name, parentId, image }: CategoryPayload,
) => {
  const formData = new FormData();

  formData.append("name", name);
  formData.append("parentId", parentId === null ? "" : String(parentId));

  if (image) {
    formData.append("image", image);
  }

  const { data } = await api.patch(`/api/categories/${id}`, formData);

  return data;
};

export const deleteCategory = async (id: number) => {
  const { data } = await api.delete(`/api/categories/${id}`);

  return data;
};
