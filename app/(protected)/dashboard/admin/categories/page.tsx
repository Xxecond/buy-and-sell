"use client";

import { ChangeEvent, useEffect, useState } from "react";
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
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";

import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/features/category/services/adminCategory";

import { getAllCategories } from "@/features/category/services/category";
import { getImageUrl } from "@/lib/imageUrl";

interface Category {
  id: number;
  name: string;
  imageUrl?: string | null;
  imagePublicId?: string | null;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editingImage, setEditingImage] = useState<File | null>(null);
  const [editingPreview, setEditingPreview] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  /* ---------------------------------------------------------------------- */
  /*                              LOAD CATEGORIES                           */
  /* ---------------------------------------------------------------------- */

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllCategories();
      setCategories(data);
    } catch (error) {
      console.error("Failed to load categories:", error);
      setError("Failed to load categories. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCategories();
  }, []);

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(() => {
      setNotice("");
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [notice]);

  /* ---------------------------------------------------------------------- */
  /*                              IMAGE HELPERS                             */
  /* ---------------------------------------------------------------------- */

  const handleCreateImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setImage(file);

    if (preview?.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setPreview(URL.createObjectURL(file));
  };

  const handleEditImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setEditingImage(file);

    if (editingPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(editingPreview);
    }

    setEditingPreview(URL.createObjectURL(file));
  };

  /* ---------------------------------------------------------------------- */
  /*                              CREATE CATEGORY                           */
  /* ---------------------------------------------------------------------- */

  const handleCreate = async () => {
    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const newCategory = await createCategory(name.trim(), image);

      setCategories((current) => [...current, newCategory]);

      setName("");
      setImage(null);

      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }

      setPreview(null);
      setNotice("Category created successfully.");

      const input = document.getElementById(
        "category-image",
      ) as HTMLInputElement | null;

      if (input) {
        input.value = "";
      }
    } catch (error: any) {
      console.error("Failed to create category:", error);

      setError(error?.response?.data?.message || "Failed to create category.");
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------------------- */
  /*                              EDIT CATEGORY                             */
  /* ---------------------------------------------------------------------- */

  const startEditing = (category: Category) => {
    if (editingPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(editingPreview);
    }

    setError("");
    setEditingId(category.id);
    setEditingName(category.name);
    setEditingImage(null);
    setEditingPreview(
      category.imageUrl ? getImageUrl(category.imageUrl) : null,
    );
  };

  const cancelEditing = () => {
    if (editingPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(editingPreview);
    }

    setEditingId(null);
    setEditingName("");
    setEditingImage(null);
    setEditingPreview(null);
  };

  const handleUpdate = async (id: number) => {
    if (!editingName.trim()) {
      setError("Category name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const updatedCategory = await updateCategory(
        id,
        editingName.trim(),
        editingImage,
      );

      setCategories((current) =>
        current.map((category) =>
          category.id === id ? updatedCategory : category,
        ),
      );

      cancelEditing();
      setNotice("Category updated successfully.");
    } catch (error: any) {
      console.error("Failed to update category:", error);

      setError(error?.response?.data?.message || "Failed to update category.");
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------------------- */
  /*                              DELETE CATEGORY                           */
  /* ---------------------------------------------------------------------- */

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      await deleteCategory(id);

      setCategories((current) =>
        current.filter((category) => category.id !== id),
      );

      if (editingId === id) {
        cancelEditing();
      }

      setNotice("Category deleted successfully.");
    } catch (error: any) {
      console.error("Failed to delete category:", error);

      setError(error?.response?.data?.message || "Failed to delete category.");
    } finally {
      setDeletingId(null);
    }
  };

  /* ---------------------------------------------------------------------- */
  /*                                  UI                                    */
  /* ---------------------------------------------------------------------- */

  return (
    <div className="min-h-full space-y-7">
      {/* PAGE HEADER */}

      <section className="mb-7 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-5 py-7 text-white shadow-sm sm:px-7 sm:py-8 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15">
                <Layers3 size={17} className="text-emerald-400" />
              </div>

              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Admin Center
              </span>
            </div>

            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              Categories
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Organize your marketplace products by creating and managing
              product categories.
            </p>
          </div>

          <div className="hidden shrink-0 sm:flex">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm">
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
          </div>
        </div>
      </section>

      {/* NOTIFICATIONS */}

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

      {/* CATEGORY STATISTICS */}

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {Array.from({ length: 2 }).map((_, index) => (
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

                <Package
                  size={15}
                  className="text-slate-300 transition group-hover:text-emerald-500"
                />
              </div>

              <p className="mt-5 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                {categories.length}
              </p>

              <p className="mt-1 text-xs font-semibold text-slate-700">
                Total Categories
              </p>

              <p className="mt-0.5 text-[11px] text-slate-400">
                Marketplace categories
              </p>
            </div>

            <div className="group rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
                  <ImagePlus size={18} className="text-blue-600" />
                </div>

                <Package
                  size={15}
                  className="text-slate-300 transition group-hover:text-emerald-500"
                />
              </div>

              <p className="mt-5 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                {categories.filter((category) => category.imageUrl).length}
              </p>

              <p className="mt-1 text-xs font-semibold text-slate-700">
                Categories With Images
              </p>

              <p className="mt-0.5 text-[11px] text-slate-400">
                Categories with uploaded images
              </p>
            </div>
          </div>
        </section>
      )}

      {/* CREATE CATEGORY */}

      <section>
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Category Management
          </p>

          <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
            Add a Category
          </h2>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
              <FolderPlus size={18} className="text-emerald-700" />
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                Create New Category
              </h3>

              <p className="text-xs text-slate-400">
                Add a category name and an optional image.
              </p>
            </div>
          </div>

          <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_220px]">
            {/* NAME AND IMAGE INPUT */}

            <div>
              <label
                htmlFor="category-name"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Category Name
              </label>

              <input
                id="category-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Shoes"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              />

              <div className="mt-5">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Category Image
                </label>

                <label
                  htmlFor="category-image"
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 transition hover:border-emerald-400 hover:bg-emerald-50/50"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm">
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

              <button
                type="button"
                onClick={handleCreate}
                disabled={saving}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <FolderPlus size={16} />
                )}

                {saving ? "Creating..." : "Create Category"}
              </button>
            </div>

            {/* IMAGE PREVIEW */}

            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700">
                Image Preview
              </p>

              <div className="aspect-square overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">
                {preview ? (
                  <Image
                    src={preview}
                    alt="Category preview"
                    fill
                    sizes="100vw"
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
      </section>

      {/* ALL CATEGORIES */}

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
              View, edit, and manage your existing categories.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            <Layers3 size={14} />
            {categories.length}{" "}
            {categories.length === 1 ? "Category" : "Categories"}
          </div>
        </div>

        {/* LOADING */}

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-slate-100 bg-white py-20 shadow-sm">
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={28} className="animate-spin text-emerald-600" />

              <p className="text-sm font-medium text-slate-500">
                Loading categories...
              </p>
            </div>
          </div>
        ) : categories.length === 0 ? (
          /* EMPTY STATE */

          <div className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-50">
              <FolderPlus size={25} className="text-slate-300" />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900">
              No categories yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Create your first product category using the form above.
            </p>
          </div>
        ) : (
          /* CATEGORY GRID */

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((category) => {
              const isEditing = editingId === category.id;
              const isDeleting = deletingId === category.id;

              return (
                <article
                  key={category.id}
                  className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-md"
                >
                  {/* CATEGORY IMAGE */}

                  <div className="relative aspect-[4/3] bg-slate-50">
                    {isEditing && editingPreview ? (
                      <Image
                        src={editingPreview}
                        alt={category.name}
                        fill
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
                        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm">
                          <ImagePlus size={22} className="text-slate-300" />
                        </div>

                        <span className="text-xs font-medium">
                          No category image
                        </span>
                      </div>
                    )}

                    {isEditing && (
                      <label
                        htmlFor={`edit-image-${category.id}`}
                        className="absolute bottom-3 right-3 flex cursor-pointer items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-md transition hover:bg-emerald-50 hover:text-emerald-700"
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

                  {/* CATEGORY DETAILS */}

                  <div className="p-4 sm:p-5">
                    {isEditing ? (
                      <>
                        <label
                          htmlFor={`edit-name-${category.id}`}
                          className="mb-2 block text-xs font-bold uppercase tracking-wider text-emerald-700"
                        >
                          Category Name
                        </label>

                        <input
                          id={`edit-name-${category.id}`}
                          type="text"
                          value={editingName}
                          onChange={(event) =>
                            setEditingName(event.target.value)
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                        />

                        {editingImage && (
                          <p className="mt-2 break-all text-xs text-emerald-700">
                            Selected: {editingImage.name}
                          </p>
                        )}

                        <div className="mt-4 flex gap-2">
                          <button
                            type="button"
                            onClick={() => void handleUpdate(category.id)}
                            disabled={saving}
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
                              Product Category
                            </p>

                            <h3 className="mt-1 break-words text-base font-bold text-slate-900">
                              {category.name}
                            </h3>

                            <p className="mt-1 text-xs text-slate-400">
                              Category ID: {category.id}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => startEditing(category)}
                            aria-label={`Edit ${category.name}`}
                            className="shrink-0 rounded-xl border border-slate-100 p-2.5 text-slate-400 transition hover:border-emerald-100 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <Edit3 size={16} />
                          </button>
                        </div>

                        <div className="mt-4 border-t border-slate-100 pt-4">
                          <button
                            type="button"
                            onClick={() => void handleDelete(category.id)}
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
            })}
          </div>
        )}
      </section>
    </div>
  );
}
