// ============================================================
// FILE: lib/react-query/queryKeys.ts
// ============================================================

import type { ProductFilters } from "@/features/product/types";

export const queryKeys = {
  auth: {
    currentUser: ["auth", "currentUser"] as const,
  },

  profile: {
    details: ["profile", "details"] as const,
    addresses: ["profile", "addresses"] as const,
  },

  products: {
    all: (filters: ProductFilters = {}) =>
      ["products", "all", filters] as const,

    detail: (id: number) => ["products", "detail", id] as const,

    category: (slug: string) => ["products", "category", slug] as const,

    myProducts: ["products", "my-products"] as const,
  },

  categories: {
    all: ["categories", "all"] as const,
  },

  reviews: {
    product: (productId: number) => ["reviews", "product", productId] as const,

    admin: ["reviews", "admin"] as const,
  },

  cart: {
    all: ["cart", "all"] as const,
  },

  wishlist: {
    all: ["wishlist", "all"] as const,
  },

  orders: {
    all: ["orders", "all"] as const,

    detail: (id: number) => ["orders", "detail", id] as const,

    seller: ["orders", "seller"] as const,
  },

  seller: {
    requests: (status?: string) =>
      ["seller", "requests", status ?? "all"] as const,

    request: ["seller", "request"] as const,

    settings: ["seller", "settings"] as const,
  },

  contact: {
    list: ["contact", "messages"] as const,
  },

  admin: {
    stats: ["admin", "stats"] as const,

    orders: ["admin", "orders"] as const,

    payments: ["admin", "payments"] as const,

    reports: ["admin", "reports"] as const,

    settings: ["admin", "settings"] as const,
  },
} as const;
