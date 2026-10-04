"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createProduct,
  uploadProductImagesForCreation,
} from "@/features/product/services/prod";
import { getAllCategories } from "@/features/category/services/category";
export default function CreateProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    categoryId: "",
    stock: "",
  });
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getAllCategories();
        setCategories(data);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setLoadingCategories(false);
      }
    };
    fetchCategories();
  }, []);
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    if (files.length > 6) {
      alert("You can upload a maximum of 6 images.");
      return;
    }
    setSelectedImages(files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedImages.length === 0) {
      alert("Please select at least one product image.");
      return;
    }

    try {
      setLoading(true);

      // 1. Upload images first
      const uploadResult = await uploadProductImagesForCreation(selectedImages);

      const images = uploadResult.images;

      if (!images || images.length === 0) {
        throw new Error("Image upload failed.");
      }

      // 2. First image becomes the primary image
      const primaryImage = images[0].imageUrl;

      // 3. Create the product using the uploaded image URLs
      await createProduct({
        title: form.title,
        description: form.description,
        price: Number(form.price),
        categoryId: Number(form.categoryId),
        imageUrl: primaryImage,
        stock: Number(form.stock),

        images: images.map(
          (image: { imageUrl: string; publicId?: string | null }) => ({
            url: image.imageUrl,
            publicId: image.publicId ?? null,
          }),
        ),
      });

      router.push("/dashboard/seller/products");
    } catch (error: any) {
      console.error("Product creation failed:", error);

      alert(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to create product.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl p-6">
      <h1 className="text-2xl font-bold">Add Product</h1>
      <p className="mt-1 text-sm text-gray-500">
        Create a new product listing.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {/* Title */}
        <div>
          <label className="mb-1 block text-sm font-medium">
            Product title
          </label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Classic White T-Shirt"
            className="w-full rounded border p-3"
            required
          />
        </div>
        {/* Description */}
        <div>
          <label className="mb-1 block text-sm font-medium">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your product..."
            rows={5}
            className="w-full rounded border p-3"
            required
          />
        </div>
        {/* Price */}
        <div>
          <label className="mb-1 block text-sm font-medium">Price</label>
          <input
            name="price"
            type="number"
            min="0"
            value={form.price}
            onChange={handleChange}
            placeholder="100"
            className="w-full rounded border p-3"
            required
          />
        </div>
        {/* Category */}
        <div>
          <label className="mb-1 block text-sm font-medium">Category</label>
          <select
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
            className="w-full rounded border p-3"
            required
            disabled={loadingCategories}
          >
            <option value="">
              {loadingCategories ? "Loading categories..." : "Select category"}
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        {/* Images */}
        <div>
          <label className="mb-1 block text-sm font-medium">
            Product Images
          </label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleImageChange}
            className="w-full rounded border p-3"
            required
          />
          <p className="mt-1 text-xs text-gray-500">
            Select up to 6 images. JPG, PNG or WebP. Maximum 5MB per image.
          </p>
          {/* Image previews */}
          {selectedImages.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-3">
              {selectedImages.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="overflow-hidden rounded border"
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt={`Preview ${index + 1}`}
                    className="h-32 w-full object-cover"
                  />
                  {index === 0 && (
                    <p className="p-1 text-center text-xs font-medium">
                      Primary image
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        {/* Stock */}
        <div>
          <label className="mb-1 block text-sm font-medium">Stock</label>
          <input
            name="stock"
            type="number"
            min="0"
            value={form.stock}
            onChange={handleChange}
            placeholder="10"
            className="w-full rounded border p-3"
            required
          />
        </div>
        {/* Buttons */}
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
            disabled={loading}
            className="rounded bg-black px-5 py-3 text-white disabled:opacity-50"
          >
            {loading ? "Uploading & Creating..." : "Create Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
