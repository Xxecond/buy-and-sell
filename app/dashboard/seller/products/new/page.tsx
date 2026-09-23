"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createProduct } from "@/features/product/services/prod";
import { getAllCategories } from "@/features/categories/services/category";
import { CategoriesType } from "@/features/categories/type";

export default function CreateProductPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    categoryId: "",
    imageUrl: "",
    stock: "",
  });

  const [categories, setCategories] = useState<CategoriesType[]>([]);
  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getAllCategories();
        setCategories(data);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      await createProduct({
        title: form.title,
        description: form.description,
        price: Number(form.price),
        available: true,
        categoryId: Number(form.categoryId),
        imageUrl: form.imageUrl,
        stock: Number(form.stock),
      });

      router.push("/dashboard/seller/products");
    } catch (error) {
      console.error("Failed to create product:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl p-6">
      <h1 className="text-2xl font-bold">Add Product</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {/* Product Title */}
        <input
          name="title"
          placeholder="Product title"
          value={form.title}
          onChange={handleChange}
          className="w-full rounded border p-3"
          required
        />

        {/* Description */}
        <textarea
          name="description"
          placeholder="Product description"
          value={form.description}
          onChange={handleChange}
          className="w-full rounded border p-3"
          rows={5}
          required
        />

        {/* Price */}
        <input
          name="price"
          type="number"
          min="0"
          placeholder="Price"
          value={form.price}
          onChange={handleChange}
          className="w-full rounded border p-3"
          required
        />

        {/* Category */}
        <select
          name="categoryId"
          value={form.categoryId}
          onChange={handleChange}
          className="w-full rounded border p-3"
          required
          disabled={categoriesLoading}
        >
          <option value="">
            {categoriesLoading
              ? "Loading categories..."
              : "Select category"}
          </option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        {/* Image URL */}
        <input
          name="imageUrl"
          type="url"
          placeholder="Product image URL"
          value={form.imageUrl}
          onChange={handleChange}
          className="w-full rounded border p-3"
          required
        />

        {/* Stock */}
        <input
          name="stock"
          type="number"
          min="0"
          placeholder="Stock quantity"
          value={form.stock}
          onChange={handleChange}
          className="w-full rounded border p-3"
          required
        />

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || categoriesLoading}
          className="rounded bg-black px-5 py-3 text-white disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Product"}
        </button>
      </form>
    </div>
  );
}