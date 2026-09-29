"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  getProductById,
  updateProduct,
} from "@/features/product/services/prod";
import { getAllCategories } from "@/features/category/services/category";

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();

  const productId = Number(params.id);

  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    categoryId: "",
    imageUrl: "",
    stock: "",
    available: true,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [product, categoriesData] = await Promise.all([
          getProductById(productId),
          getAllCategories(),
        ]);

        setCategories(categoriesData);

        setForm({
          title: product.title,
          description: product.description,
          price: String(product.price),
          categoryId: String(product.categoryId),
          imageUrl: product.imageUrl,
          stock: String(product.stock),
          available: product.available,
        });
      } catch (error) {
        console.error("Failed to load product:", error);
      } finally {
        setLoading(false);
      }
    };

    if (!Number.isNaN(productId)) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [productId]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleAvailabilityChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setForm((current) => ({
      ...current,
      available: e.target.checked,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);

      await updateProduct(productId, {
        title: form.title,
        description: form.description,
        price: Number(form.price),
        available: form.available,
        categoryId: Number(form.categoryId),
        imageUrl: form.imageUrl,
        stock: Number(form.stock),
      });

      router.push("/dashboard/seller/products");
    } catch (error) {
      console.error("Failed to update product:", error);
      alert("Failed to update product.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <p>Loading product...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl p-6">
      <h1 className="text-2xl font-bold">Edit Product</h1>

      <p className="mt-1 text-sm text-gray-500">
        Update your product information.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label className="mb-1 block text-sm font-medium">
            Product title
          </label>

          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            className="w-full rounded border p-3"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Description
          </label>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={5}
            className="w-full rounded border p-3"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Price
          </label>

          <input
            name="price"
            type="number"
            min="0"
            value={form.price}
            onChange={handleChange}
            className="w-full rounded border p-3"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Category
          </label>

          <select
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
            className="w-full rounded border p-3"
            required
          >
            <option value="">Select category</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Image URL
          </label>

          <input
            name="imageUrl"
            type="url"
            value={form.imageUrl}
            onChange={handleChange}
            className="w-full rounded border p-3"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Stock
          </label>

          <input
            name="stock"
            type="number"
            min="0"
            value={form.stock}
            onChange={handleChange}
            className="w-full rounded border p-3"
            required
          />
        </div>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={form.available}
            onChange={handleAvailabilityChange}
          />

          <span>Product is available</span>
        </label>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded border px-5 py-3"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="rounded bg-black px-5 py-3 text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}