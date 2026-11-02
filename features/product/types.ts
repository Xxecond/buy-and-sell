export type ProductImage = {
  id: number;
  url: string;
  publicId?: string | null;
  sortOrder: number;
  isPrimary: boolean;
};

export type ProductCategory = {
  id: number;
  name: string;
};

export type Product = {
  id: number;
  title: string;
  description: string;
  price: number | string;
  available: boolean;
  stock: number;
  imageUrl: string;

  status: "PENDING" | "APPROVED" | "REJECTED";

  sellerId: number;
  storeId?: number | null;
  categoryId: number;

  images?: ProductImage[];

  category?: ProductCategory;
  sizes?: string[];
  colors?: string[];

  // Product review aggregates returned by the backend.
  averageRating?: number;
  reviewCount?: number;

  // Legacy properties retained for compatibility.
  rating?: number | string | { rating?: number | string };
  reviews?:
    | number
    | string
    | Array<{ rating?: number | string }>
    | { count?: number | string; rating?: number | string };

  createdAt?: string;
};

export type CreateProductData = {
  title: string;
  description: string;
  price: number;
  categoryId: number;
  images?: {
    url: string;
    publicId?: string | null;
  }[];
  imageUrl: string;
  stock: number;
  colors?: string[];
};

export type ProductData = {
  title: string;
  description: string;
  price: number;
  available: boolean;
  categoryId: number;
  imageUrl: string;
  stock: number;
};

export type UpdateroductData = {
  title: string;
  description: string;
  price: number;
  categoryId: number;
  imageUrl: string;
  stock: number;
};

export type ProductFilters = {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "price_asc" | "price_desc" | "newest" | "oldest";
};
