"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  getProductById,
  updateProduct,
  uploadProductImages,
  deleteProductImage,
  setPrimaryProductImage,
} from "@/features/product/services/prod";
import { getAllCategories } from "@/features/category/services/category";
import { getImageUrl } from "@/lib/imageUrl";
type ProductImage = {
  id: number;
  url: string;
  publicId?: string | null;
  sortOrder: number;
  isPrimary: boolean;
};
export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const productId = Number(params.id);
  const [categories, setCategories] = useState<any[]>([]);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingImageId, setDeletingImageId] = useState<number | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    categoryId: "",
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
        setImages(product.images || []);
        setForm({
          title: product.title,
          description: product.description,
          price: String(product.price),
          categoryId: String(product.categoryId),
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
    >,
  ) => {
    const { name, value } = e.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };
  const handleAvailabilityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((current) => ({
      ...current,
      available: e.target.checked,
    }));
  };
  const handleImageSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const totalImages = images.length + selectedImages.length + files.length;
    if (totalImages > 6) {
      alert("A product can have a maximum of 6 images.");
      return;
    }
    setSelectedImages((current) => [...current, ...files]);
  };
  const removeSelectedImage = (index: number) => {
    setSelectedImages((current) =>
      current.filter((_, imageIndex) => imageIndex !== index),
    );
  };
  const handleDeleteImage = async (imageId: number) => {
    if (images.length <= 1) {
      alert("A product must have at least one image.");
      return;
    }
    const confirmed = window.confirm(
      "Are you sure you want to delete this image?",
    );
    if (!confirmed) return;
    try {
      setDeletingImageId(imageId);
      await deleteProductImage(imageId);
      const product = await getProductById(productId);
      setImages(product.images || []);
    } catch (error) {
      console.error("Failed to delete image:", error);
      alert("Failed to delete image.");
    } finally {
      setDeletingImageId(null);
    }
  };

  const handleSetPrimary = async (imageId: number) => {
    try {
      await setPrimaryProductImage(imageId);

      const product = await getProductById(productId);

      setImages(product.images || []);
    } catch (error) {
      console.error("Failed to set primary image:", error);
      alert("Failed to set primary image.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);

      // Add new images first
      if (selectedImages.length > 0) {
        await uploadProductImages(productId, selectedImages);
      }

      // Get the latest product/images
      const updatedProduct = await getProductById(productId);

      const updatedImages = updatedProduct.images || [];

      const primaryImage =
        updatedImages.find((image: ProductImage) => image.isPrimary)?.url ||
        updatedImages[0]?.url ||
        "";

      // Update product information
      await updateProduct(productId, {
        title: form.title,
        description: form.description,
        price: Number(form.price),
        available: form.available,
        categoryId: Number(form.categoryId),
        imageUrl: primaryImage,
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
    <div className="max-w-3xl p-6">
      <h1 className="text-2xl font-bold">Edit Product</h1>
      <p className="mt-1 text-sm text-gray-500">
        Update your product information and images.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        {/* PRODUCT IMAGES */}
        <div>
          <label className="mb-3 block text-sm font-medium">
            Product Images
          </label>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {images.map((image) => (
              <div
                key={image.id}
                className="relative overflow-hidden rounded-lg border"
              >
                <img
                  src={getImageUrl(image.url)}
                  alt={form.title}
                  className="h-40 w-full object-cover"
                />
                {image.isPrimary && (
                  <span className="absolute left-2 top-2 rounded bg-black px-2 py-1 text-xs text-white">
                    Primary
                  </span>
                )}
                <div className="flex gap-2 p-2">
                  {!image.isPrimary && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(image.id)}
                      className="flex-1 rounded border px-2 py-1 text-xs"
                    >
                      Make Primary
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteImage(image.id)}
                    disabled={deletingImageId === image.id}
                    className="flex-1 rounded bg-red-600 px-2 py-1 text-xs text-white disabled:opacity-50"
                  >
                    {deletingImageId === image.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
            {/* NEW IMAGE PREVIEWS */}
            {selectedImages.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="relative overflow-hidden rounded-lg border"
              >
                <img
                  src={URL.createObjectURL(file)}
                  alt={`New image ${index + 1}`}
                  className="h-40 w-full object-cover"
                />
                <span className="absolute left-2 top-2 rounded bg-blue-600 px-2 py-1 text-xs text-white">
                  New
                </span>
                <button
                  type="button"
                  onClick={() => removeSelectedImage(index)}
                  className="absolute right-2 top-2 rounded bg-red-600 px-2 py-1 text-xs text-white"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <label className="mt-4 inline-block cursor-pointer rounded border px-4 py-2 text-sm">
            Add Images
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleImageSelection}
              className="hidden"
            />
          </label>
          <p className="mt-2 text-xs text-gray-500">
            Maximum 6 images per product.
          </p>
        </div>
        {/* TITLE */}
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
        {/* DESCRIPTION */}
        <div>
          <label className="mb-1 block text-sm font-medium">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={5}
            className="w-full rounded border p-3"
            required
          />
        </div>
        {/* PRICE */}
        <div>
          <label className="mb-1 block text-sm font-medium">Price</label>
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
        {/* CATEGORY */}
        <div>
          <label className="mb-1 block text-sm font-medium">Category</label>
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
        {/* STOCK */}
        <div>
          <label className="mb-1 block text-sm font-medium">Stock</label>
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
        {/* AVAILABILITY */}
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={form.available}
            onChange={handleAvailabilityChange}
          />
          <span>Product is available</span>
        </label>
        {/* ACTIONS */}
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
