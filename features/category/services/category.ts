import api from "@/lib/api";
import { normalizeCategoryTree } from "@/features/category/types";

export const getAllCategories = async () => {
  const response = await api.get("/api/categories");
  const normalized = normalizeCategoryTree(response.data);
  return normalized;
};

export const getCategoryTree = async () => {
  const response = await api.get("/api/categories");
  return normalizeCategoryTree(response.data);
};

export const getMainCategories = async () => {
  const categories = await getCategoryTree();
  return categories.filter((category) => !category.parentId);
};

export const getCategoryById = async (id: number) => {
  const response = await api.get(`/api/categories/${id}`);
  return response.data;
};
