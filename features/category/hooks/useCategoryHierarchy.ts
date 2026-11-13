"use client";

import { useMemo } from "react";

import type { CategoryNode } from "@/features/category/types";

export function useCategoryHierarchy(categories: CategoryNode[] = []) {
  return useMemo(() => {
    const mainCategories = categories.filter((category) => !category.parentId);

    const categoryMap = new Map<number, CategoryNode>();
    categories.forEach((category) => categoryMap.set(category.id, category));

    return {
      mainCategories,
      categoryMap,
      getSubcategories: (parentId?: number | string | null) => {
        if (parentId === null || parentId === undefined || parentId === "") {
          return [] as CategoryNode[];
        }

        const numericParentId = Number(parentId);
        const parent = categoryMap.get(numericParentId);
        return parent?.children ?? [];
      },
      getMainCategoryForSubcategory: (categoryId?: number | string | null) => {
        if (categoryId === null || categoryId === undefined || categoryId === "") {
          return null;
        }

        const numericCategoryId = Number(categoryId);
        const category = categoryMap.get(numericCategoryId);

        if (!category) {
          return null;
        }

        if (!category.parentId) {
          return category;
        }

        return categoryMap.get(category.parentId) ?? null;
      },
    };
  }, [categories]);
}
