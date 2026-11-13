export type CategoriesType  = {
    id: string;
    name: string;

}

export type CategoryNode = {
  id: number;
  name: string;
  slug?: string | null;
  parentId?: number | null;
  imageUrl?: string | null;
  imagePublicId?: string | null;
  _count?: {
    products?: number;
    productCount?: number;
  };
  children?: CategoryNode[];
  parent?: CategoryNode | null;
};

export const normalizeCategoryTree = (
  input: unknown,
): CategoryNode[] => {
  const list = Array.isArray(input)
    ? input
    : Array.isArray((input as { categories?: unknown[] } | null)?.categories)
      ? (input as { categories: unknown[] }).categories
      : Array.isArray((input as { data?: unknown[] } | null)?.data)
        ? (input as { data: unknown[] }).data
        : Array.isArray((input as { tree?: unknown[] } | null)?.tree)
          ? (input as { tree: unknown[] }).tree
          : [];

  const flattened = list
    .map((category) => {
      const item = category as Partial<CategoryNode> & {
        parent_id?: number | null;
        parentId?: number | null;
        children?: CategoryNode[];
        subcategories?: CategoryNode[];
      };

      const normalized: CategoryNode = {
        id: Number(item.id),
        name: String(item.name ?? "Untitled category"),
        slug: item.slug ?? null,
        parentId:
          item.parentId ?? item.parent_id ?? null,
        imageUrl: item.imageUrl ?? null,
        imagePublicId: item.imagePublicId ?? null,
        _count: item._count ?? undefined,
        children: Array.isArray(item.children)
          ? item.children.map((child) => ({
              ...(child as CategoryNode),
              parentId: Number((child as CategoryNode).parentId ?? item.id),
            }))
          : Array.isArray(item.subcategories)
            ? item.subcategories.map((child) => ({
                ...(child as CategoryNode),
                parentId: Number((child as CategoryNode).parentId ?? item.id),
              }))
            : [],
      };

      return normalized;
    })
    .filter((category) => Number.isFinite(category.id));

  const categoryMap = new Map<number, CategoryNode>();

  flattened.forEach((category) => {
    categoryMap.set(category.id, {
      ...category,
      children: category.children ?? [],
    });
  });

  flattened.forEach((category) => {
    if (category.parentId && categoryMap.has(category.parentId)) {
      const parent = categoryMap.get(category.parentId);
      if (parent) {
        parent.children = parent.children ?? [];
        const exists = parent.children.some((child) => child.id === category.id);
        if (!exists) {
          parent.children.push({
            ...categoryMap.get(category.id)!,
            parentId: category.parentId,
          });
        }
      }
    }
  });

  const roots = flattened
    .filter((category) => !category.parentId)
    .map((category) => {
      const node = categoryMap.get(category.id) ?? category;
      return {
        ...node,
        children: [...(node.children ?? [])].sort((a, b) =>
          a.name.localeCompare(b.name),
        ),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  if (roots.length > 0) {
    return roots;
  }

  return flattened
    .map((category) => ({
      ...category,
      children: [...(category.children ?? [])].sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
};

export const findCategoryById = (
  categories: CategoryNode[],
  categoryId: number | string | null | undefined,
): CategoryNode | null => {
  if (categoryId === null || categoryId === undefined || categoryId === "") {
    return null;
  }

  const targetId = Number(categoryId);

  if (!Number.isFinite(targetId)) {
    return null;
  }

  const stack = [...categories];

  while (stack.length > 0) {
    const category = stack.pop();
    if (!category) continue;

    if (category.id === targetId) {
      return category;
    }

    if (category.children?.length) {
      stack.push(...category.children);
    }
  }

  return null;
};

export const flattenCategoryTree = (categories: CategoryNode[]): CategoryNode[] => {
  const flattened: CategoryNode[] = [];

  const walk = (items: CategoryNode[]) => {
    items.forEach((item) => {
      flattened.push(item);
      if (item.children?.length) {
        walk(item.children);
      }
    });
  };

  walk(categories);

  return flattened;
};

export const getMainCategories = (categories: CategoryNode[]) =>
  categories.filter((category) => !category.parentId);

export const getSubcategoriesForParent = (
  categories: CategoryNode[],
  parentId: number | string | null | undefined,
): CategoryNode[] => {
  const parent = findCategoryById(categories, parentId);
  return parent?.children ?? [];
};