import api from "@/lib/api";
import {
  CreateProductData,
  Product,
  UpdateroductData,
  ProductFilters,
} from "../types";

export const getAllProducts = async (filters: ProductFilters = {}) => {
  const params = new URLSearchParams();

  if (filters.search) params.set("search", filters.search);

  if (filters.category) {
    params.set("category", filters.category);
  }

  if (filters.minPrice !== undefined) {
    params.set("minPrice", String(filters.minPrice));
  }

  if (filters.maxPrice !== undefined) {
    params.set("maxPrice", String(filters.maxPrice));
  }

  if (filters.sort) {
    params.set("sort", filters.sort);
  }

  const query = params.toString();

  const response = await api.get(`/api/products${query ? `?${query}` : ""}`);

  return response.data;
};

export const getProductsByCategory = async (slug: string) => {
  const response = await api.get(
    `/api/products/category/${encodeURIComponent(slug)}`,
  );

  return response.data;
};

export const getProductById = async (id: number) => {
  const response = await api.get(`/api/products/${id}`);
  return response.data;
};

export const getMyProductById = async (id: number) => {
  const response = await api.get(`/api/products/my-products/${id}`);
  return response.data;
};

export const getMyProducts = async () => {
  const response = await api.get<Product[]>("/api/products/my-products");
  return response.data;
};

export const setPrimaryProductImage = async (imageId: number) => {
  const response = await api.patch(`/api/product-images/${imageId}/primary`);

  return response.data;
};

export const createProduct = async (data: CreateProductData) => {
  const response = await api.post("/api/products", data);
  return response.data;
};

export const uploadProductImages = async (productId: number, files: File[]) => {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("images", file);
  });

  const response = await api.post(
    `/api/product-images/product/${productId}`,
    formData,
  );

  return response.data.images;
};

export const updateProduct = async (id: number, product: UpdateroductData) => {
  const response = await api.put(`/api/products/${id}`, product);
  return response.data;
};

export const deleteProduct = async (id: number) => {
  const response = await api.delete(`/api/products/${id}`);
  return response.data;
};

export const deleteProductData = async (imageId: number) => {
  const response = await api.delete(`/api/product-images/${imageId}`);
  return response.data;
};

export const deleteProductImage = async (imageId: number) => {
  const response = await api.delete(`/api/product-images/${imageId}`);
  return response.data;
};

export const uploadProductImagesForCreation = async (files: File[]) => {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("images", file);
  });

  const response = await api.post("/api/uploads/products", formData);
  return response.data;
};

// Admin: retrieve product revisions awaiting approval.
export const getPendingProductRevisions = async () => {
  const response = await api.get("/api/products/admin/revisions/pending");

  return response.data;
};

// Admin: approve a submitted product revision.
export const approveProductRevision = async (revisionId: number) => {
  const response = await api.patch(
    `/api/products/admin/revisions/${revisionId}/approve`,
  );

  return response.data;
};

// Admin: reject a submitted product revision.
export const rejectProductRevision = async (revisionId: number) => {
  const response = await api.patch(
    `/api/products/admin/revisions/${revisionId}/reject`,
  );

  return response.data;
};
