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
} from "lucide-react";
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
  /* ---------------------------------------------------------------------- */
  /*                              LOAD CATEGORIES                           */
  /* ---------------------------------------------------------------------- */
  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await getAllCategories();
      setCategories(data);
    } catch (error) {
      console.error("Failed to load categories:", error);
      alert("Failed to load categories.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadCategories();
  }, []);
  /* ---------------------------------------------------------------------- */
  /*                              IMAGE HELPERS                             */
  /* ---------------------------------------------------------------------- */
  const handleCreateImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5MB.");
      return;
    }
    setImage(file);
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
  };
  const handleEditImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5MB.");
      return;
    }
    setEditingImage(file);
    const objectUrl = URL.createObjectURL(file);
    setEditingPreview(objectUrl);
  };
  /* ---------------------------------------------------------------------- */
  /*                              CREATE CATEGORY                           */
  /* ---------------------------------------------------------------------- */
  const handleCreate = async () => {
    if (!name.trim()) {
      alert("Category name is required.");
      return;
    }
    try {
      setSaving(true);
      const newCategory = await createCategory(name.trim(), image);
      setCategories((current) => [...current, newCategory]);
      setName("");
      setImage(null);
      setPreview(null);
      const input = document.getElementById(
        "category-image",
      ) as HTMLInputElement | null;
      if (input) {
        input.value = "";
      }
    } catch (error: any) {
      console.error("Failed to create category:", error);
      alert(error?.response?.data?.message || "Failed to create category.");
    } finally {
      setSaving(false);
    }
  };
  /* ---------------------------------------------------------------------- */
  /*                              EDIT CATEGORY                             */
  /* ---------------------------------------------------------------------- */
  const startEditing = (category: Category) => {
    setEditingId(category.id);
    setEditingName(category.name);
    setEditingImage(null);
    setEditingPreview(
      category.imageUrl ? getImageUrl(category.imageUrl) : null,
    );
  };
  const cancelEditing = () => {
    setEditingId(null);
    setEditingName("");
    setEditingImage(null);
    setEditingPreview(null);
  };
  const handleUpdate = async (id: number) => {
    if (!editingName.trim()) {
      alert("Category name is required.");
      return;
    }
    try {
      setSaving(true);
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
    } catch (error: any) {
      console.error("Failed to update category:", error);
      alert(error?.response?.data?.message || "Failed to update category.");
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
    if (!confirmed) {
      return;
    }
    try {
      setDeletingId(id);
      await deleteCategory(id);
      setCategories((current) =>
        current.filter((category) => category.id !== id),
      );
    } catch (error: any) {
      console.error("Failed to delete category:", error);
      alert(error?.response?.data?.message || "Failed to delete category.");
    } finally {
      setDeletingId(null);
    }
  };
  /* ---------------------------------------------------------------------- */
  /*                                  UI                                    */
  /* ---------------------------------------------------------------------- */
  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* ---------------------------------------------------------------- */}
        {/* HEADER                                                           */}
        {/* ---------------------------------------------------------------- */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Categories
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Create and manage product categories for your marketplace.
          </p>
        </div>
        {/* ---------------------------------------------------------------- */}
        {/* CREATE CATEGORY                                                  */}
        {/* ---------------------------------------------------------------- */}
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
              <FolderPlus className="h-5 w-5 text-slate-700" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Add Category</h2>
              <p className="text-sm text-slate-500">
                Add a name and an optional category image.
              </p>
            </div>
          </div>
          <div className="grid gap-6 lg:grid-cols-[1fr_220px]">
            {/* NAME */}
            <div>
              <label
                htmlFor="category-name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Category name
              </label>
              <input
                id="category-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Shoes"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
              />
              {/* CREATE IMAGE */}
              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Category image
                </label>
                <label
                  htmlFor="category-image"
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 transition hover:border-slate-400 hover:bg-slate-100"
                >
                  <ImagePlus className="h-5 w-5 text-slate-500" />
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      Choose image
                    </p>
                    <p className="text-xs text-slate-500">
                      JPG, PNG or WebP · Max 5MB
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
              </div>
              <button
                type="button"
                onClick={handleCreate}
                disabled={saving}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FolderPlus className="h-4 w-4" />
                )}
                {saving ? "Saving..." : "Create Category"}
              </button>
            </div>
            {/* PREVIEW */}
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Preview</p>
              <div className="aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                {preview ? (
                  <img
                    src={preview}
                    alt="Category preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-slate-400">
                    <ImagePlus className="mb-2 h-8 w-8" />
                    <span className="text-xs">No image selected</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        {/* ---------------------------------------------------------------- */}
        {/* CATEGORY LIST                                                    */}
        {/* ---------------------------------------------------------------- */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              All Categories
            </h2>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              {categories.length}{" "}
              {categories.length === 1 ? "category" : "categories"}
            </span>
          </div>
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20">
              <Loader2 className="h-7 w-7 animate-spin text-slate-400" />
            </div>
          ) : categories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
              <FolderPlus className="mx-auto mb-3 h-10 w-10 text-slate-300" />
              <h3 className="font-medium text-slate-700">No categories yet</h3>
              <p className="mt-1 text-sm text-slate-500">
                Create your first product category above.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {categories.map((category) => {
                const isEditing = editingId === category.id;
                const isDeleting = deletingId === category.id;
                return (
                  <div
                    key={category.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    {/* IMAGE */}
                    <div className="relative aspect-[4/3] bg-slate-100">
                      {isEditing && editingPreview ? (
                        <img
                          src={editingPreview}
                          alt={category.name}
                          className="h-full w-full object-cover"
                        />
                      ) : category.imageUrl ? (
                        <img
                          src={getImageUrl(category.imageUrl)}
                          alt={category.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center text-slate-400">
                          <ImagePlus className="mb-2 h-8 w-8" />
                          <span className="text-xs">No image</span>
                        </div>
                      )}
                      {isEditing && (
                        <label
                          htmlFor={`edit-image-${category.id}`}
                          className="absolute bottom-3 right-3 flex cursor-pointer items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-md transition hover:bg-slate-50"
                        >
                          <ImagePlus className="h-4 w-4" />
                          Replace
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
                    {/* CONTENT */}
                    <div className="p-4">
                      {isEditing ? (
                        <>
                          <input
                            type="text"
                            value={editingName}
                            onChange={(event) =>
                              setEditingName(event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                          />
                          <div className="mt-4 flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleUpdate(category.id)}
                              disabled={saving}
                              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
                            >
                              {saving ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Save className="h-4 w-4" />
                              )}
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditing}
                              disabled={saving}
                              className="flex items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-slate-600 hover:bg-slate-50"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-semibold text-slate-900">
                                {category.name}
                              </h3>
                              <p className="mt-1 text-xs text-slate-400">
                                ID: {category.id}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => startEditing(category)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                              aria-label={`Edit ${category.name}`}
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDelete(category.id)}
                            disabled={isDeleting}
                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                          >
                            {isDeleting ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                            {isDeleting ? "Deleting..." : "Delete"}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
