
import api from "@/lib/api";

import type {
  CreateProductData,
  Product,
  UpdateroductData,
  ProductFilters,
} from "../types";

export const getAllProducts = async (
  filters: ProductFilters = {},
): Promise<Product[]> => {
  const params = new URLSearchParams();

  if (filters.search) params.set("search", filters.search);
  if (filters.category) params.set("category", filters.category);
  if (filters.minPrice !== undefined) {
    params.set("minPrice", String(filters.minPrice));
  }
  if (filters.maxPrice !== undefined) {
    params.set("maxPrice", String(filters.maxPrice));
  }
  if (filters.sort) params.set("sort", filters.sort);

  const query = params.toString();

  const response = await api.get<Product[]>(
    `/api/products${query ? `?${query}` : ""}`,
  );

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

export const getMyProducts = async (): Promise<Product[]> => {
  const response = await api.get<Product[]>("/api/products/my-products");
  return response.data;
};

export const createProduct = async (data: CreateProductData) => {
  const response = await api.post("/api/products", data);
  return response.data;
};

export const updateProduct = async (id: number, product: UpdateroductData) => {
  const response = await api.put(`/api/products/${id}`, product);
  return response.data;
};

export const deleteProduct = async (id: number) => {
  const response = await api.delete(`/api/products/${id}`);
  return response.data;
};

// Product images

export const setPrimaryProductImage = async (imageId: number) => {
  const response = await api.patch(`/api/product-images/${imageId}/primary`);
  return response.data;
};

export const uploadProductImages = async (productId: number, files: File[]) => {
  const formData = new FormData();

  files.forEach((file) => formData.append("images", file));

  const response = await api.post(
    `/api/product-images/product/${productId}`,
    formData,
  );

  return response.data.images;
};

export const deleteProductImage = async (imageId: number) => {
  const response = await api.delete(`/api/product-images/${imageId}`);
  return response.data;
};

// Retained for compatibility with existing imports.
export const deleteProductData = deleteProductImage;

// Product image uploads during product creation

export const uploadProductImagesForCreation = async (files: File[]) => {
  const formData = new FormData();

  files.forEach((file) => formData.append("images", file));

  const response = await api.post("/api/uploads/products", formData);
  return response.data;
};

// Admin product revisions

export const getPendingProductRevisions = async () => {
  const response = await api.get("/api/products/admin/revisions/pending");
  return response.data;
};

export const approveProductRevision = async (revisionId: number) => {
  const response = await api.patch(
    `/api/products/admin/revisions/${revisionId}/approve`,
  );

  return response.data;
};

export const rejectProductRevision = async (revisionId: number) => {
  const response = await api.patch(
    `/api/products/admin/revisions/${revisionId}/reject`,
  );

  return response.data;
};

type UploadedProductImage = {
  url: string;
  processedUrl: string | null;
  publicId: string | null;
};

type ProductCreationData = Omit<CreateProductData, "imageUrl" | "images">;

const normalizeUploadedImages = (response: unknown): UploadedProductImage[] => {
  const data = response as
    | UploadedProductImage[]
    | { images?: UploadedProductImage[] }
    | null;

  const uploadedImages = Array.isArray(data) ? data : data?.images;

  if (!Array.isArray(uploadedImages)) {
    throw new Error("Image upload failed. Please try again.");
  }

  return uploadedImages
    .map((image) => {
      if (typeof image === "string") {
        return {
          url: image,
          processedUrl: null,
          publicId: null,
        };
      }

      const item = image as Record<string, unknown>;

      return {
        url: String(
          item.url ??
            item.secure_url ??
            item.secureUrl ??
            item.imageUrl ??
            "",
        ),
        processedUrl:
          typeof item.processedUrl === "string"
            ? item.processedUrl
            : null,
        publicId: String(item.publicId ?? item.public_id ?? "") || null,
      };
    })
    .filter((image) => image.url.trim() !== "");
};

export const createProductWithImages = async (
  product: ProductCreationData,
  files: File[],
) => {
  const formData = new FormData();

  files.forEach((file) => formData.append("images", file));

  const uploadResponse = await api.post("/api/uploads/products", formData);

  const images = normalizeUploadedImages(uploadResponse.data);

  if (images.length === 0) {
    throw new Error("No valid product images were uploaded.");
  }

  return createProduct({
    ...product,
    imageUrl: images[0].url,
    images,
  });
};

export const getFeaturedProducts = async (limit = 8): Promise<Product[]> => {
  const response = await api.get<Product[]>(
    `/api/products/featured?limit=${limit}`,
  );

  return response.data;
};
