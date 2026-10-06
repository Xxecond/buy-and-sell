"use client";

import { useEffect, useState } from "react";
import {
  FolderTree,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  Layers3,
  Loader2,
} from "lucide-react";

import { getAllCategories } from "@/features/category/services/category";
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/features/category/services/adminCategory";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadCategories = async () => {
    try {
      const data = await getAllCategories();
      setCategories(data);
    } catch (error) {
      console.error("Failed to load categories:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async () => {
    if (!name.trim() || creating) return;

    try {
      setCreating(true);

      await createCategory(name.trim());

      setName("");
      await loadCategories();
    } catch (error: any) {
      alert(error?.response?.data?.message || "Failed to create category");
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (id: number) => {
    if (!editingName.trim() || updatingId !== null) return;

    try {
      setUpdatingId(id);

      await updateCategory(id, editingName.trim());

      setEditingId(null);
      setEditingName("");

      await loadCategories();
    } catch (error: any) {
      alert(error?.response?.data?.message || "Failed to update category");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await deleteCategory(id);
      await loadCategories();
    } catch (error: any) {
      alert(error?.response?.data?.message || "Failed to delete category");
    } finally {
      setDeletingId(null);
    }
  };

  const startEditing = (id: number, categoryName: string) => {
    setEditingId(id);
    setEditingName(categoryName);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingName("");
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8 lg:py-10">
          {/* Header skeleton */}
          <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 animate-pulse rounded-2xl bg-slate-100" />

              <div className="space-y-2">
                <div className="h-7 w-48 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-4 w-72 animate-pulse rounded-lg bg-slate-100" />
              </div>
            </div>
          </div>

          {/* Form skeleton */}
          <div className="mb-8 h-28 animate-pulse rounded-2xl bg-white shadow-sm" />

          {/* Category skeletons */}
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-20 animate-pulse rounded-2xl bg-white shadow-sm"
              />
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        {/* Page Header */}
        <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-100/60 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 right-40 h-32 w-32 rounded-full bg-teal-100/50 blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100">
                <FolderTree size={27} className="text-emerald-700" />
              </div>

              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Platform Management
                </p>

                <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Categories
                </h1>

                <p className="mt-1 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                  Create, organize, and manage the categories used throughout
                  your marketplace.
                </p>
              </div>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
              <Layers3 size={16} className="text-emerald-600" />
              <span>
                {categories.length}{" "}
                {categories.length === 1 ? "category" : "categories"}
              </span>
            </div>
          </div>
        </section>

        {/* Create Category */}
        <section className="mb-8 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
              <Plus size={20} className="text-emerald-700" />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">Add New Category</h2>
              <p className="mt-1 text-sm text-slate-500">
                Create a category for products in your marketplace.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleCreate();
                  }
                }}
                placeholder="e.g. Shoes, Watches, Clothing"
                disabled={creating}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            <button
              type="button"
              onClick={handleCreate}
              disabled={!name.trim() || creating}
              className="flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
            >
              {creating ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus size={17} />
                  Add Category
                </>
              )}
            </button>
          </div>
        </section>

        {/* Categories */}
        <section>
          <div className="mb-5 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                All Categories
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage the categories available on your platform.
              </p>
            </div>
          </div>

          {categories.length === 0 ? (
            <div className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-50">
                <FolderTree size={30} className="text-slate-400" />
              </div>

              <h3 className="mt-5 font-bold text-slate-900">
                No categories yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Create your first category above to start organizing products in
                your marketplace.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {categories.map((category, index) => {
                const isEditing = editingId === category.id;
                const isUpdating = updatingId === category.id;
                const isDeleting = deletingId === category.id;

                return (
                  <div
                    key={category.id}
                    className={`rounded-2xl border bg-white shadow-sm transition ${
                      isEditing
                        ? "border-emerald-200 shadow-md"
                        : "border-slate-100 hover:border-emerald-100 hover:shadow-md"
                    }`}
                  >
                    {isEditing ? (
                      /* Edit Mode */
                      <div className="p-4 sm:p-5">
                        <div className="mb-3 flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50">
                            <Pencil size={15} className="text-emerald-700" />
                          </div>

                          <p className="text-sm font-bold text-slate-800">
                            Edit Category
                          </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                          <input
                            autoFocus
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleUpdate(category.id);
                              }

                              if (e.key === "Escape") {
                                cancelEditing();
                              }
                            }}
                            disabled={isUpdating}
                            className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50 disabled:opacity-60"
                          />

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleUpdate(category.id)}
                              disabled={!editingName.trim() || isUpdating}
                              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300 sm:flex-none"
                            >
                              {isUpdating ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <Check size={16} />
                              )}
                              <span className="sm:hidden">
                                {isUpdating ? "Saving..." : "Save"}
                              </span>
                              <span className="hidden sm:inline">
                                {isUpdating ? "Saving..." : "Save"}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={cancelEditing}
                              disabled={isUpdating}
                              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 sm:flex-none"
                            >
                              <X size={16} />
                              Cancel
                            </button>
                          </div>
                        </div>

                        <p className="mt-2 text-xs text-slate-400">
                          Press Enter to save or Escape to cancel.
                        </p>
                      </div>
                    ) : (
                      /* Normal Mode */
                      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                        <div className="flex min-w-0 items-center gap-4">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                            <FolderTree
                              size={19}
                              className="text-emerald-700"
                            />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="truncate font-bold text-slate-800">
                                {category.name}
                              </h3>

                              <span className="hidden rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500 sm:inline-flex">
                                #{index + 1}
                              </span>
                            </div>

                            <p className="mt-0.5 text-xs text-slate-400">
                              Category ID: {category.id}
                            </p>
                          </div>
                        </div>

                        <div className="flex w-full gap-2 sm:w-auto">
                          <button
                            type="button"
                            onClick={() =>
                              startEditing(category.id, category.name)
                            }
                            disabled={isDeleting}
                            className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                          >
                            <Pencil size={15} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(category.id)}
                            disabled={isDeleting}
                            className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-red-100 bg-white px-4 text-sm font-semibold text-red-600 transition hover:bg-red-50 hover:border-red-200 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                          >
                            {isDeleting ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <Trash2 size={15} />
                            )}
                            {isDeleting ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
