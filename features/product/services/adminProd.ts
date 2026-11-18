import api from "@/lib/api";

export type ProductStatus = "PENDING" | "APPROVED" | "REJECTED";

export type AdminProduct = {
  id: number;
  title: string;
  description: string;
  price: number | string;
  stock: number;
  imageUrl: string;
  category?: {
    name: string;
  };
  seller?: {
    name: string;
  };
};

export type ProductImage = {
  id?: number;
  url?: string;
  publicId?: string | null;
  sortOrder?: number;
  isPrimary?: boolean;
  isRevisionUpload?: boolean;
};

export type ProductRevision = {
  id: number;
  productId: number;
  sellerId: number;

  title: string;
  description: string;
  price: number | string;
  categoryId: number;
  imageUrl: string;
  stock: number;

  colors?: string[];
  images?: ProductImage[];

  createdAt?: string;
  updatedAt?: string;

  product?: {
    id: number;
    title: string;
    description: string;
    price: number | string;
    stock: number;
    categoryId?: number;
    imageUrl?: string | null;
    colors?: string[];

    images?: ProductImage[];

    category?: {
      id?: number;
      name: string;
    };

    seller?: {
      id?: number;
      name?: string;
    };
  };

  seller?: {
    id?: number;
    name?: string;
  };

  category?: {
    id?: number;
    name: string;
  };
};

// ADMIN PRODUCTS

export const getPendingProducts = async (): Promise<AdminProduct[]> => {
  const { data } = await api.get("/api/products/admin/pending");

  return data;
};

export const updateProductStatus = async (
  productId: number,
  status: Exclude<ProductStatus, "PENDING">,
) => {
  const { data } = await api.patch(`/api/products/admin/${productId}/status`, {
    status,
  });

  return data;
};

export const deleteProduct = async (id: number) => {
  const { data } = await api.delete(`/api/products/${id}`);

  return data;
};

// PRODUCT REVISIONS

export const getPendingProductRevisions = async (): Promise<
  ProductRevision[]
> => {
  const { data } = await api.get("/api/products/admin/revisions/pending");

  return data.revisions ?? [];
};

export const approveProductRevision = async (revisionId: number) => {
  const { data } = await api.patch(
    `/api/products/admin/revisions/${revisionId}/approve`,
  );

  return data;
};

export const rejectProductRevision = async (revisionId: number) => {
  const { data } = await api.patch(
    `/api/products/admin/revisions/${revisionId}/reject`,
  );

  return data;
};
