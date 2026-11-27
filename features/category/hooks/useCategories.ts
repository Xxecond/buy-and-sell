"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getAllCategories,
  getMainCategories,
} from "@/features/category/services/category";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: getAllCategories,
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
  });
}

export function useMainCategories(limit = 4) {
  return useQuery({
    queryKey: ["categories", "main", limit],

    queryFn: () => getMainCategories(limit),

    staleTime: 1000 * 60 * 10,

    gcTime: 1000 * 60 * 30,
  });
}
