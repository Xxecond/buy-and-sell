export type ProductImage = {
  id: number;
  url: string;
  processedUrl?: string | null;
  publicId?: string | null;
  sortOrder: number;
  isPrimary: boolean;
};

export type ProductCategory = {
  id: number;
  name: string;
  slug?: string | null;
  parentId?: number | null;
  parent?: ProductCategory | null;
  children?: ProductCategory[];
};

export type ProductGender = "MEN" | "WOMEN" | "UNISEX";

export type ProductAgeGroup = "ADULT" | "KIDS" | "BABY";

export type ProductCondition = "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";

export type ProductAttributes = {
  gender?: ProductGender | null;
  ageGroup?: ProductAgeGroup | null;
  brand?: string | null;
  sizes?: string[];
  material?: string | null;
  condition?: ProductCondition | null;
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
  colors?: string[];

  // Product attributes
  gender?: ProductGender | null;
  ageGroup?: ProductAgeGroup | null;
  brand?: string | null;
  sizes?: string[];
  material?: string | null;
  condition?: ProductCondition | null;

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
    processedUrl?: string | null;
    publicId?: string | null;
  }[];
  imageUrl: string;
  stock: number;
  colors?: string[];

  // Product attributes
  gender?: ProductGender | null;
  ageGroup?: ProductAgeGroup | null;
  brand?: string | null;
  sizes?: string[];
  material?: string | null;
  condition?: ProductCondition | null;
};

export type ProductData = {
  title: string;
  description: string;
  price: number;
  available: boolean;
  categoryId: number;
  imageUrl: string;
  stock: number;

  // Product attributes
  gender?: ProductGender | null;
  ageGroup?: ProductAgeGroup | null;
  brand?: string | null;
  sizes?: string[];
  material?: string | null;
  condition?: ProductCondition | null;
};

export type UpdateroductData = {
  title: string;
  description: string;
  price: number;
  categoryId: number;
  imageUrl: string;
  stock: number;

  // Product attributes
  gender?: ProductGender | null;
  ageGroup?: ProductAgeGroup | null;
  brand?: string | null;
  sizes?: string[];
  material?: string | null;
  condition?: ProductCondition | null;
};

export type ProductFilters = {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "price_asc" | "price_desc" | "newest" | "oldest";
};