"use client";

import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  Edit3,
  FolderPlus,
  ImagePlus,
  Loader2,
  Save,
  Trash2,
  X,
  Layers3,
  Package,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Plus,
} from "lucide-react";
import Image from "next/image";
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/features/category/services/adminCategory";
import { useCategories } from "@/features/category/hooks/useCategories";
import { getImageUrl } from "@/lib/imageUrl";
import HeaderCard from "@/components/cards/AdminHeroCard";
import { useCategoryHierarchy } from "@/features/category/hooks/useCategoryHierarchy";

interface Category {
  id: number;
  name: string;
  imageUrl?: string | null;
  imagePublicId?: string | null;
  parentId?: number | null;
  parent?: Category | null;
  children?: Category[];
  _count?: {
    products?: number;
    productCount?: number;
  };
}

type CreationMode = "main" | "sub";

export default function AdminCategoriesPage() {
  const {
    data: categories = [],
    isLoading: loading,
    error: categoriesError,
    refetch,
  } = useCategories();

  const hierarchy = useCategoryHierarchy(categories as Category[]);
  const mainCategories = hierarchy.mainCategories as Category[];

  const formRef = useRef<HTMLElement | null>(null);

  const [saving, setSaving] = useState(false);
  const [creationMode, setCreationMode] = useState<CreationMode>("main");

  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editingParentId, setEditingParentId] = useState("");
  const [editingImage, setEditingImage] = useState<File | null>(null);
  const [editingPreview, setEditingPreview] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [expandedCategories, setExpandedCategories] = useState<Set<number>>(
    new Set(),
  );

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const toggleCategory = (categoryId: number) => {
    setExpandedCategories((previous) => {
      const updated = new Set(previous);

      if (updated.has(categoryId)) {
        updated.delete(categoryId);
      } else {
        updated.add(categoryId);
      }

      return updated;
    });
  };

  const expandAllCategories = () => {
    setExpandedCategories(
      new Set(mainCategories.map((category) => category.id)),
    );
  };

  const collapseAllCategories = () => {
    setExpandedCategories(new Set());
  };

  const allCategoriesExpanded =
    mainCategories.length > 0 &&
    mainCategories.every((category) => expandedCategories.has(category.id));

  useEffect(() => {
    if (categoriesError) {
      console.error("Failed to load categories:", categoriesError);
      setError("Failed to load categories. Please try again.");
    }
  }, [categoriesError]);

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(() => {
      setNotice("");
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }

      if (editingPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(editingPreview);
      }
    };
  }, [preview, editingPreview]);

  const validateImage = (file: File): string | null => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      return "Please select a JPG, PNG, or WebP image.";
    }

    if (file.size > 5 * 1024 * 1024) {
      return "Image must be smaller than 5MB.";
    }

    return null;
  };

  const clearCreateImage = () => {
    setImage(null);
    setPreview(null);

    const input = document.getElementById(
      "category-image",
    ) as HTMLInputElement | null;

    if (input) input.value = "";
  };

  const handleCreateImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const validationError = validateImage(file);

    if (validationError) {
      setError(validationError);
      event.target.value = "";
      return;
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleEditImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const validationError = validateImage(file);

    if (validationError) {
      setError(validationError);
      event.target.value = "";
      return;
    }

    setError("");
    setEditingImage(file);
    setEditingPreview(URL.createObjectURL(file));
  };

  const resetCreateForm = () => {
    setName("");
    setParentId("");
    setCreationMode("main");
    clearCreateImage();
  };

  const openCreateForm = (mode: CreationMode, selectedParentId = "") => {
    setCreationMode(mode);
    setParentId(selectedParentId);
    setError("");

    formRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    if (creationMode === "sub" && !parentId) {
      setError("Please select a main category.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await createCategory(
        name.trim(),
        image,
        creationMode === "sub" ? Number(parentId) : null,
      );

      await refetch();

      if (creationMode === "sub") {
        const selectedParentId = Number(parentId);

        setExpandedCategories((previous) => {
          const updated = new Set(previous);
          updated.add(selectedParentId);
          return updated;
        });
      }

      resetCreateForm();

      setNotice(
        creationMode === "main"
          ? "Main category created successfully."
          : "Subcategory created successfully.",
      );
    } catch (err: unknown) {
      console.error("Failed to create category:", err);

      const message =
        (
          err as {
            response?: { data?: { message?: string } };
          }
        )?.response?.data?.message || "Failed to create category.";

      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (category: Category) => {
    setError("");
    setEditingId(category.id);
    setEditingName(category.name);
    setEditingParentId(category.parentId ? String(category.parentId) : "");
    setEditingImage(null);
    setEditingPreview(
      category.imageUrl ? getImageUrl(category.imageUrl) : null,
    );

    if (category.parentId) {
      setExpandedCategories((previous) => {
        const updated = new Set(previous);
        updated.add(category.parentId!);
        return updated;
      });
    }
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingName("");
    setEditingParentId("");
    setEditingImage(null);
    setEditingPreview(null);
  };

  const handleUpdate = async (category: Category) => {
    if (!editingName.trim()) {
      setError("Category name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await updateCategory(
        category.id,
        editingName.trim(),
        editingImage,
        category.parentId ? Number(editingParentId) : null,
      );

      await refetch();

      cancelEditing();

      setNotice("Category updated successfully.");
    } catch (err: unknown) {
      console.error("Failed to update category:", err);

      const message =
        (
          err as {
            response?: { data?: { message?: string } };
          }
        )?.response?.data?.message || "Failed to update category.";

      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category: Category) => {
    const hasChildren = Boolean(category.children?.length);

    const message = hasChildren
      ? `Delete "${category.name}"? This category has ${category.children?.length} subcategories.`
      : `Are you sure you want to delete "${category.name}"?`;

    const confirmed = window.confirm(message);

    if (!confirmed) return;

    try {
      setDeletingId(category.id);
      setError("");

      await deleteCategory(category.id);

      await refetch();

      if (editingId === category.id) {
        cancelEditing();
      }

      setExpandedCategories((previous) => {
        const updated = new Set(previous);
        updated.delete(category.id);

        if (category.parentId) {
          updated.add(category.parentId);
        }

        return updated;
      });

      setNotice("Category deleted successfully.");
    } catch (err: unknown) {
      console.error("Failed to delete category:", err);

      const message =
        (
          err as {
            response?: { data?: { message?: string } };
          }
        )?.response?.data?.message || "Failed to delete category.";

      setError(message);
    } finally {
      setDeletingId(null);
    }
  };

  const categoryStats = useMemo(
    () => ({
      total: categories.length,
      main: mainCategories.length,
      sub: categories.filter((category) => category.parentId).length,
      withImages: categories.filter((category) => category.imageUrl).length,
    }),
    [categories, mainCategories.length],
  );

  const renderCategoryCard = (category: Category) => {
    const isEditing = editingId === category.id;
    const isDeleting = deletingId === category.id;
    const isMain = !category.parentId;

    return (
      <article
        key={category.id}
        className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-200 hover:border-emerald-200 hover:shadow-md"
      >
        <div className="relative aspect-[16/9] bg-slate-100">
          {isEditing && editingPreview ? (
            <Image
              src={editingPreview}
              alt={category.name}
              fill
              unoptimized={editingPreview.startsWith("blob:")}
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
              className="object-cover"
            />
          ) : category.imageUrl ? (
            <Image
              src={getImageUrl(category.imageUrl)}
              alt={category.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-slate-400">
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                <ImagePlus size={20} className="text-slate-300" />
              </div>
              <span className="text-xs font-medium">No category image</span>
            </div>
          )}

          {isEditing && (
            <label
              htmlFor={`edit-image-${category.id}`}
              className="absolute bottom-2 right-2 flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-md transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
            >
              <ImagePlus size={14} />
              Replace Image
              <input
                id={`edit-image-${category.id}`}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleEditImageChange}
              />
            </label>
          )}
        </div>

        <div className="p-4">
          {isEditing ? (
            <>
              <label
                htmlFor={`edit-name-${category.id}`}
                className="mb-2 block text-xs font-bold uppercase tracking-wider text-emerald-700"
              >
                {isMain ? "Main category name" : "Subcategory name"}
              </label>

              <input
                id={`edit-name-${category.id}`}
                type="text"
                value={editingName}
                onChange={(event) => setEditingName(event.target.value)}
                className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
              />

              {!isMain && (
                <>
                  <label
                    htmlFor={`edit-parent-${category.id}`}
                    className="mb-2 mt-4 block text-xs font-bold uppercase tracking-wider text-emerald-700"
                  >
                    Parent category
                  </label>

                  <select
                    id={`edit-parent-${category.id}`}
                    value={editingParentId}
                    onChange={(event) => setEditingParentId(event.target.value)}
                    className="block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 transition focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  >
                    {mainCategories
                      .filter((item) => item.id !== category.id)
                      .map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                  </select>
                </>
              )}

              {editingImage && (
                <p className="mt-2 break-all text-xs text-emerald-700">
                  Selected: {editingImage.name}
                </p>
              )}

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => void handleUpdate(category)}
                  disabled={saving || !editingName.trim()}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Save size={15} />
                  )}
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={saving}
                  aria-label="Cancel editing"
                  className="flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 disabled:opacity-50"
                >
                  <X size={16} />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                    {isMain ? "Main category" : "Subcategory"}
                  </p>

                  <h3 className="mt-1 break-words text-base font-bold text-slate-900">
                    {category.name}
                  </h3>

                  <p className="mt-1 text-[11px] text-slate-400">
                    ID: {category.id}
                  </p>

                  {category.parentId && (
                    <p className="mt-1 text-[11px] font-medium text-slate-500">
                      Parent:{" "}
                      {mainCategories.find(
                        (item) => item.id === category.parentId,
                      )?.name ?? "Unknown"}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => startEditing(category)}
                  aria-label={`Edit ${category.name}`}
                  className="shrink-0 rounded-xl border border-slate-200 p-2.5 text-slate-400 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <Edit3 size={16} />
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                  <Package size={12} />
                  {category._count?.products ??
                    category._count?.productCount ??
                    0}{" "}
                  products
                </span>

                {!isMain && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                    <ChevronRight size={12} />
                    Subcategory
                  </span>
                )}
              </div>

              {isMain && (
                <button
                  type="button"
                  onClick={() => openCreateForm("sub", String(category.id))}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <Plus size={15} />
                  Add Subcategory
                </button>
              )}

              <div className="mt-3 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => void handleDelete(category)}
                  disabled={isDeleting || saving}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-100 bg-white px-3 py-2.5 text-sm font-bold text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isDeleting ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Trash2 size={15} />
                  )}
                  {isDeleting ? "Deleting..." : "Delete Category"}
                </button>
              </div>
            </>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-full space-y-7">
      <HeaderCard
        icon={Layers3}
        title="Categories"
        description="Organize your marketplace products by creating and managing product categories."
        rightContent={
          <div className="hidden rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm sm:block">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Marketplace
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="text-sm font-semibold text-white">
                Category Management
              </span>
            </div>
          </div>
        }
      />

      {notice && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <p className="flex-1 font-medium">{notice}</p>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 transition hover:bg-emerald-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p className="flex-1">{error}</p>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
            className="rounded-lg p-1 transition hover:bg-red-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
              <div className="mt-5 h-7 w-20 animate-pulse rounded-lg bg-slate-100" />
              <div className="mt-2 h-3 w-28 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <section>
            <div className="mb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Platform Snapshot
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                Category Statistics
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="group rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                    <Layers3 size={18} className="text-emerald-700" />
                  </div>
                  <Package size={15} className="text-slate-300" />
                </div>

                <p className="mt-5 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                  {categoryStats.total}
                </p>

                <p className="mt-1 text-xs font-semibold text-slate-700">
                  Total Categories
                </p>

                <p className="mt-0.5 text-[11px] text-slate-400">
                  {categoryStats.main} main · {categoryStats.sub} subcategories
                </p>
              </div>

              <div className="group rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
                    <ImagePlus size={18} className="text-blue-600" />
                  </div>
                  <Package size={15} className="text-slate-300" />
                </div>

                <p className="mt-5 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                  {categoryStats.withImages}
                </p>

                <p className="mt-1 text-xs font-semibold text-slate-700">
                  Categories With Images
                </p>

                <p className="mt-0.5 text-[11px] text-slate-400">
                  Includes main and child categories
                </p>
              </div>
            </div>
          </section>

          <section ref={formRef}>
            <div className="mb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Category Management
              </p>

              <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                Add Categories
              </h2>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                    <FolderPlus size={18} className="text-emerald-700" />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                      Create New Category
                    </h3>
                    <p className="text-xs text-slate-400">
                      Choose whether to create a main category or a subcategory.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="mb-6 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCreationMode("main");
                      setParentId("");
                      setError("");
                    }}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold transition ${
                      creationMode === "main"
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Layers3 size={17} />
                    Main Category
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCreationMode("sub");
                      setParentId("");
                      setError("");
                    }}
                    disabled={mainCategories.length === 0}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      creationMode === "sub"
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Plus size={17} />
                    Subcategory
                  </button>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1fr_220px]">
                  <div>
                    <label
                      htmlFor="category-name"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      {creationMode === "main"
                        ? "Main Category Name"
                        : "Subcategory Name"}
                    </label>

                    <input
                      id="category-name"
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder={
                        creationMode === "main"
                          ? "e.g. Clothing"
                          : "e.g. Men's Clothing"
                      }
                      className="block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 transition placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                    />

                    {creationMode === "sub" && (
                      <>
                        <label
                          htmlFor="category-parent"
                          className="mb-2 mt-5 block text-sm font-semibold text-slate-700"
                        >
                          Parent Category
                        </label>

                        <select
                          id="category-parent"
                          value={parentId}
                          onChange={(event) => setParentId(event.target.value)}
                          className="block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 transition focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                        >
                          <option value="">Select a main category</option>

                          {mainCategories.map((category) => (
                            <option
                              key={category.id}
                              value={String(category.id)}
                            >
                              {category.name}
                            </option>
                          ))}
                        </select>
                      </>
                    )}

                    <div className="mt-5">
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Category Image
                      </label>

                      <label
                        htmlFor="category-image"
                        className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 transition hover:border-emerald-400 hover:bg-emerald-50/50"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                          <ImagePlus size={19} className="text-emerald-700" />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-700">
                            Choose an image
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            JPG, PNG or WebP · Maximum 5MB
                          </p>
                        </div>

                        <input
                          id="category-image"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={handleCreateImageChange}
                        />
                      </label>

                      {image && (
                        <p className="mt-2 break-all text-xs text-emerald-700">
                          Selected: {image.name}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => void handleCreate()}
                        disabled={
                          saving ||
                          !name.trim() ||
                          (creationMode === "sub" && !parentId)
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {saving ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <FolderPlus size={16} />
                        )}

                        {saving
                          ? "Creating..."
                          : creationMode === "main"
                            ? "Create Main Category"
                            : "Create Subcategory"}
                      </button>

                      <button
                        type="button"
                        onClick={resetCreateForm}
                        disabled={saving}
                        className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-semibold text-slate-700">
                      Image Preview
                    </p>

                    <div className="relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                      {preview ? (
                        <Image
                          src={preview}
                          alt="Category preview"
                          fill
                          unoptimized
                          sizes="(max-width: 1024px) 100vw, 220px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center text-slate-400">
                          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
                            <ImagePlus size={25} className="text-slate-300" />
                          </div>

                          <span className="text-xs font-medium">
                            No image selected
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Marketplace Organization
                </p>

                <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                  All Categories
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Open a main category to show its subcategories. Close it to
                  hide them.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={expandAllCategories}
                  disabled={
                    mainCategories.length === 0 || allCategoriesExpanded
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronDown size={14} />
                  Expand All
                </button>

                <button
                  type="button"
                  onClick={collapseAllCategories}
                  disabled={expandedCategories.size === 0}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronUp size={14} />
                  Collapse All
                </button>

                <button
                  type="button"
                  onClick={() => openCreateForm("main")}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                >
                  <Plus size={14} />
                  Add Main
                </button>

                <button
                  type="button"
                  onClick={() => openCreateForm("sub")}
                  disabled={mainCategories.length === 0}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={14} />
                  Add Subcategory
                </button>
              </div>
            </div>

            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
              <Layers3 size={14} />
              {categoryStats.total}{" "}
              {categoryStats.total === 1 ? "Category" : "Categories"}
            </div>

            {mainCategories.length === 0 ? (
              <div className="rounded-2xl border border-slate-100 bg-white px-5 py-12 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-50">
                  <FolderPlus size={25} className="text-slate-300" />
                </div>

                <h3 className="mt-4 text-base font-bold text-slate-900">
                  No categories yet
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Create your first main category to get started.
                </p>

                {categoriesError && (
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    Try Again
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {mainCategories.map((category) => {
                  const isExpanded = expandedCategories.has(category.id);
                  const childrenCount = category.children?.length ?? 0;

                  return (
                    <div
                      key={category.id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() => toggleCategory(category.id)}
                        aria-expanded={isExpanded}
                        aria-controls={`subcategories-${category.id}`}
                        className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition hover:bg-slate-50 sm:px-5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                            <Layers3 size={19} className="text-emerald-700" />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                              Main Category
                            </p>

                            <h3 className="mt-0.5 truncate text-sm font-bold text-slate-900 sm:text-base">
                              {category.name}
                            </h3>

                            <p className="mt-0.5 text-xs text-slate-400">
                              {childrenCount}{" "}
                              {childrenCount === 1
                                ? "subcategory"
                                : "subcategories"}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                          <span className="hidden rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex">
                            {isExpanded ? "Hide" : "Show"} subcategories
                          </span>

                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 sm:hidden">
                            {isExpanded ? "Hide" : "Show"}
                          </span>

                          <div
                            className={`flex h-9 w-9 items-center justify-center rounded-full transition duration-200 ${
                              isExpanded
                                ? "rotate-90 bg-emerald-100 text-emerald-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            <ChevronRight size={19} />
                          </div>
                        </div>
                      </button>

                      {isExpanded && (
                        <div
                          id={`subcategories-${category.id}`}
                          className="border-t border-slate-100 bg-slate-50/70 p-4 sm:p-5"
                        >
                          <div className="mb-4 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <div className="h-4 w-1 rounded-full bg-emerald-500" />

                              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-600">
                                Subcategories
                              </h4>
                            </div>

                            <span className="text-xs font-medium text-slate-400">
                              {childrenCount} total
                            </span>
                          </div>

                          {childrenCount > 0 ? (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                              {category.children!.map((child) =>
                                renderCategoryCard(child),
                              )}
                            </div>
                          ) : (
                            <div className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-8 text-center">
                              <FolderPlus
                                size={22}
                                className="mx-auto text-slate-300"
                              />

                              <p className="mt-2 text-sm font-semibold text-slate-600">
                                No subcategories yet
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                Add subcategories to organize this category.
                              </p>
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              openCreateForm("sub", String(category.id))
                            }
                            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
                          >
                            <Plus size={14} />
                            Add Subcategory
                          </button>
                        </div>
                      )}

                      <div className="border-t border-slate-100 p-4 sm:p-5">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                          {renderCategoryCard(category)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
