"use client";

import { useEffect, useState } from "react";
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
    if (!name.trim()) return;

    try {
      await createCategory(name);

      setName("");

      await loadCategories();
    } catch (error: any) {
      alert(error?.response?.data?.message || "Failed to create category");
    }
  };

  const handleUpdate = async (id: number) => {
    if (!editingName.trim()) return;

    try {
      await updateCategory(id, editingName);

      setEditingId(null);
      setEditingName("");

      await loadCategories();
    } catch (error: any) {
      alert(error?.response?.data?.message || "Failed to update category");
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?",
    );

    if (!confirmed) return;

    try {
      await deleteCategory(id);

      await loadCategories();
    } catch (error: any) {
      alert(error?.response?.data?.message || "Failed to delete category");
    }
  };

  if (loading) {
    return (
      <main className="p-6">
        <p>Loading categories...</p>
      </main>
    );
  }

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Categories</h1>

      <div className="mt-6 flex gap-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category name"
          className="rounded-lg border px-4 py-2"
        />

        <button
          onClick={handleCreate}
          className="rounded-lg bg-black px-4 py-2 text-white"
        >
          Add Category
        </button>
      </div>

      <div className="mt-6 space-y-3">
        {categories.map((category) => (
          <div
            key={category.id}
            className="flex items-center justify-between rounded-xl border p-4"
          >
            {editingId === category.id ? (
              <div className="flex gap-3">
                <input
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  className="rounded-lg border px-3 py-2"
                />

                <button
                  onClick={() => handleUpdate(category.id)}
                  className="rounded-lg bg-black px-3 py-2 text-white"
                >
                  Save
                </button>

                <button
                  onClick={() => {
                    setEditingId(null);
                    setEditingName("");
                  }}
                  className="rounded-lg border px-3 py-2"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <span>{category.name}</span>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingId(category.id);
                      setEditingName(category.name);
                    }}
                    className="rounded-lg border px-3 py-2"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(category.id)}
                    className="rounded-lg border px-3 py-2"
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
