"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import {
  ArrowLeft,
  Check,
  ImagePlus,
  PackagePlus,
  Plus,
  Upload,
  X,
} from "lucide-react";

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

  // Product colors
  const [colors, setColors] = useState<string[]>([]);
  const [colorInput, setColorInput] = useState("");
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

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

  useEffect(() => {
    const urls = selectedImages.map((file) => URL.createObjectURL(file));

    setImagePreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedImages]);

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

  /*
   * IMAGE HANDLING
   */


  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const input = e.target;
  const files = Array.from(input.files || []);

  if (files.length === 0) return;

  // Check the total number of selected images.
  if (selectedImages.length + files.length > 6) {
    alert("You can upload a maximum of 6 images in total.");
    input.value = "";
    return;
  }

  // Validate file types.
  const invalidFile = files.find(
    (file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  );

  if (invalidFile) {
    alert("Only JPG, PNG, and WebP images are allowed.");
    input.value = "";
    return;
  }

  // Validate file sizes.
  const oversizedFile = files.find((file) => file.size > 5 * 1024 * 1024);

  if (oversizedFile) {
    alert("Each image must be 5MB or smaller.");
    input.value = "";
    return;
  }

  // Append new images instead of replacing existing selections.
  setSelectedImages((current) => [...current, ...files]);

  // Reset the input so the same file can be selected again if needed.
  input.value = "";
};


  const removeSelectedImage = (indexToRemove: number) => {
    setSelectedImages((current) =>
      current.filter((_, index) => index !== indexToRemove),
    );
  };

  /*
   * COLOR HANDLING
   */

  const addColor = () => {
    const color = colorInput.trim();

    if (!color) {
      return;
    }

    /*
     * Prevent duplicate colors.
     * "Black" and "black" are treated as
     * the same color.
     */
    const alreadyExists = colors.some(
      (existingColor) => existingColor.toLowerCase() === color.toLowerCase(),
    );

    if (alreadyExists) {
      setColorInput("");

      return;
    }

    setColors((current) => [...current, color]);

    setColorInput("");
  };

  const removeColor = (colorToRemove: string) => {
    setColors((current) => current.filter((color) => color !== colorToRemove));
  };

  /*
   * Allow pressing Enter to add a color.
   */
  const handleColorKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();

      addColor();
    }
  };

  /*
   * SUBMIT PRODUCT
   */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedImages.length === 0) {
      alert("Please select at least one product image.");

      return;
    }

    /*
     * Optional:
     * Require at least one color.
     *
     * Remove this block if you want colors
     * to be completely optional.
     */
    if (colors.length === 0) {
      alert("Please add at least one product color.");

      return;
    }

    try {
      setLoading(true);

      /*
       * 1. Upload images first
       */
      const uploadResult = await uploadProductImagesForCreation(selectedImages);

      const images = uploadResult.images;

      if (!images || images.length === 0) {
        throw new Error("Image upload failed.");
      }

      /*
       * 2. First image becomes primary image
       */
      const primaryImage = images[0].imageUrl;

      /*
       * 3. Create product
       *
       * Colors are now sent to the backend.
       */
      await createProduct({
        title: form.title,
        description: form.description,
        price: Number(form.price),
        categoryId: Number(form.categoryId),
        imageUrl: primaryImage,
        stock: Number(form.stock),

        colors,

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
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        {/* ================= PAGE HEADER ================= */}

        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
              aria-label="Go back"
            >
              <ArrowLeft size={19} />
            </button>

            <div>
              <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-700">
                Seller Center
              </p>

              <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Add Product
              </h1>

              <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
                Create a new product listing and add it to your store.
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 sm:flex">
            <PackagePlus size={15} />
            New Product
          </div>
        </div>

        {/* ================= MAIN LAYOUT ================= */}

        <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
          {/* ================= FORM ================= */}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ================= BASIC INFORMATION ================= */}

            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-slate-900">
                  Product Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Add the basic details customers will see.
                </p>
              </div>

              <div className="space-y-5">
                {/* TITLE */}

                <div>
                  <label
                    htmlFor="title"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Product title
                  </label>

                  <input
                    id="title"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Classic White T-Shirt"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
                    required
                  />
                </div>

                {/* DESCRIPTION */}

                <div>
                  <label
                    htmlFor="description"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Description
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the product, its condition, features, size, material, or anything customers should know..."
                    rows={6}
                    className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
                    required
                  />

                  <p className="mt-1.5 text-xs text-slate-400">
                    Give customers enough information to make a confident
                    purchase.
                  </p>
                </div>

                {/* PRICE + STOCK */}

                <div className="grid gap-5 sm:grid-cols-2">
                  {/* PRICE */}

                  <div>
                    <label
                      htmlFor="price"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Price
                    </label>

                    <div className="relative">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                        GH₵
                      </span>

                      <input
                        id="price"
                        name="price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.price}
                        onChange={handleChange}
                        placeholder="100.00"
                        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-14 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
                        required
                      />
                    </div>
                  </div>

                  {/* STOCK */}

                  <div>
                    <label
                      htmlFor="stock"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Stock quantity
                    </label>

                    <input
                      id="stock"
                      name="stock"
                      type="number"
                      min="0"
                      value={form.stock}
                      onChange={handleChange}
                      placeholder="10"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
                      required
                    />
                  </div>
                </div>

                {/* CATEGORY */}

                <div>
                  <label
                    htmlFor="categoryId"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Category
                  </label>

                  <select
                    id="categoryId"
                    name="categoryId"
                    value={form.categoryId}
                    onChange={handleChange}
                    disabled={loadingCategories}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                    required
                  >
                    <option value="">
                      {loadingCategories
                        ? "Loading categories..."
                        : "Select a category"}
                    </option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* ================= COLORS ================= */}

                <div>
                  <div className="mb-2">
                    <label
                      htmlFor="color"
                      className="block text-sm font-semibold text-slate-700"
                    >
                      Product colors
                    </label>

                    <p className="mt-1 text-xs text-slate-400">
                      Add every color available for this product.
                    </p>
                  </div>

                  {/* COLOR INPUT */}

                  <div className="flex gap-2">
                    <input
                      id="color"
                      type="text"
                      value={colorInput}
                      onChange={(e) => setColorInput(e.target.value)}
                      onKeyDown={handleColorKeyDown}
                      placeholder="e.g. Black"
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
                    />

                    <button
                      type="button"
                      onClick={addColor}
                      disabled={!colorInput.trim()}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus size={16} />
                      Add
                    </button>
                  </div>

                  {/* COLOR TAGS */}

                  {colors.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {colors.map((color) => (
                        <div
                          key={color}
                          className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-700"
                        >
                          <span>{color}</span>

                          <button
                            type="button"
                            onClick={() => removeColor(color)}
                            className="flex h-5 w-5 items-center justify-center rounded-full text-emerald-500 transition hover:bg-red-100 hover:text-red-600"
                            aria-label={`Remove ${color}`}
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3">
                      <p className="text-xs text-slate-400">
                        No colors added yet. Type a color above and click Add.
                      </p>
                    </div>
                  )}

                  <p className="mt-3 text-xs text-slate-400">
                    Example: Black, White, Blue, Red, Gold
                  </p>
                </div>
              </div>
            </section>

            {/* ================= IMAGES ================= */}

            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-slate-900">
                  Product Images
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Add clear images of your product. The first image will be your
                  primary product image.
                </p>
              </div>

              {/* UPLOAD AREA */}

              <label
                htmlFor="product-images"
                className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-5 py-9 text-center transition hover:border-emerald-300 hover:bg-emerald-50/40 sm:py-12"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm transition group-hover:bg-emerald-100">
                  <ImagePlus size={27} />
                </div>

                <h3 className="mt-4 text-sm font-bold text-slate-800 sm:text-base">
                  Click to upload product images
                </h3>

                <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500 sm:text-sm">
                  JPG, PNG or WebP. You can select up to 6 images, with a
                  maximum of 5MB per image.
                </p>

                <span className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 shadow-sm">
                  <Upload size={15} />
                  Choose Images
                </span>

                <input
                  id="product-images"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleImageChange}
                  className="sr-only"
                  required={selectedImages.length === 0}
                />
              </label>

              {/* IMAGE PREVIEWS */}
              {selectedImages.length > 0 && (
                <div className="mt-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">
                        Selected Images
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Your first image will be the primary product image.
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      {selectedImages.length}/6
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {selectedImages.map((file, index) => {
                      const previewUrl = imagePreviews[index];
                      if (!previewUrl) return null;
                      return (
                        <div
                          key={`${file.name}-${file.size}-${index}`}
                          className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
                        >
                          <img
                            src={previewUrl}
                            alt={`Product preview ${index + 1}`}
                            className="aspect-square w-full object-cover"
                          />
                          {/* PRIMARY IMAGE BADGE */}
                          {index === 0 && (
                            <span className="absolute left-2 top-2 rounded-full bg-emerald-700 px-2.5 py-1 text-[10px] font-bold uppercase text-white">
                              Primary
                            </span>
                          )}
                          {/* REMOVE IMAGE BUTTON */}
                          <button
                            type="button"
                            onClick={() => removeSelectedImage(index)}
                            aria-label={`Remove image ${index + 1}`}
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-700 shadow transition hover:bg-red-50 hover:text-red-600"
                          >
                            <X size={16} />
                          </button>
                          {/* IMAGE NAME */}
                          <div className="truncate border-t border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
                            Image {index + 1}: {file.name}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            {/* ================= ACTIONS ================= */}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => router.back()}
                disabled={loading}
                className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Uploading & Creating...
                  </>
                ) : (
                  <>
                    <PackagePlus size={17} />
                    Create Product
                  </>
                )}
              </button>
            </div>
          </form>

          {/* ================= SIDEBAR ================= */}

          <aside className="space-y-5 lg:sticky lg:top-6">
            {/* LISTING TIPS */}

            <section className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600">
                <PackagePlus size={20} />
              </div>

              <h2 className="text-lg font-bold">Create a great listing</h2>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Good product listings help customers understand exactly what
                they&apos;re buying.
              </p>

              <div className="mt-5 space-y-4">
                <div className="flex gap-3">
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                    <Check size={12} />
                  </div>

                  <p className="text-sm leading-5 text-slate-300">
                    Use clear, high-quality product images.
                  </p>
                </div>

                <div className="flex gap-3">
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                    <Check size={12} />
                  </div>

                  <p className="text-sm leading-5 text-slate-300">
                    Write an accurate and useful description.
                  </p>
                </div>

                <div className="flex gap-3">
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                    <Check size={12} />
                  </div>

                  <p className="text-sm leading-5 text-slate-300">
                    Set the correct price and available stock.
                  </p>
                </div>

                <div className="flex gap-3">
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                    <Check size={12} />
                  </div>

                  <p className="text-sm leading-5 text-slate-300">
                    Choose the category that best matches your product.
                  </p>
                </div>

                <div className="flex gap-3">
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                    <Check size={12} />
                  </div>

                  <p className="text-sm leading-5 text-slate-300">
                    Add every available product color.
                  </p>
                </div>
              </div>
            </section>

            {/* IMAGE GUIDELINES */}

            <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <ImagePlus size={19} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Image guidelines
                  </h3>

                  <p className="text-xs text-slate-500">
                    Make your products stand out.
                  </p>
                </div>
              </div>

              <ul className="mt-5 space-y-3 text-xs leading-5 text-slate-500">
                <li className="flex gap-2">
                  <span className="text-emerald-600">•</span>
                  Use well-lit images with the product clearly visible.
                </li>

                <li className="flex gap-2">
                  <span className="text-emerald-600">•</span>
                  Avoid blurry or heavily edited images.
                </li>

                <li className="flex gap-2">
                  <span className="text-emerald-600">•</span>
                  Use different angles when possible.
                </li>

                <li className="flex gap-2">
                  <span className="text-emerald-600">•</span>
                  Your first image will be displayed as the main image.
                </li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
