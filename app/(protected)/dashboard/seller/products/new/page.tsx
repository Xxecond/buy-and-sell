"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, PackagePlus, Plus, Upload, X } from "lucide-react";

import { Button } from "@/components/ui";
import SellerHeroCard from "@/components/cards/sellerHeroCard";

import {
  createProduct,
  uploadProductImagesForCreation,
} from "@/features/product/services/prod";

import { useCategories } from "@/features/category/hooks/useCategories";

export default function CreateProductPage() {
  const router = useRouter();

  const { data: categories = [], isLoading: loadingCategories } =
    useCategories();

  const [loading, setLoading] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [colorInput, setColorInput] = useState("");
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    categoryId: "",
    stock: "",
  });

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
    const { name, value } = e.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const files = Array.from(input.files || []);

    if (files.length === 0) return;

    if (selectedImages.length + files.length > 6) {
      setErrorMessage("You can upload a maximum of 6 images in total.");
      input.value = "";
      return;
    }

    const invalidFile = files.find(
      (file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type),
    );

    if (invalidFile) {
      setErrorMessage("Only JPG, PNG, and WebP images are allowed.");
      input.value = "";
      return;
    }

    const oversizedFile = files.find((file) => file.size > 5 * 1024 * 1024);

    if (oversizedFile) {
      setErrorMessage("Each image must be 5MB or smaller.");
      input.value = "";
      return;
    }

    setErrorMessage("");
    setSelectedImages((current) => [...current, ...files]);
    input.value = "";
  };

  const removeSelectedImage = (indexToRemove: number) => {
    setSelectedImages((current) =>
      current.filter((_, index) => index !== indexToRemove),
    );
  };

  const addColor = () => {
    const color = colorInput.trim();

    if (!color) return;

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

  const handleColorKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addColor();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.price ||
      !form.categoryId ||
      form.stock === ""
    ) {
      setErrorMessage("Please fill in all required fields.");
      return;
    }

    if (Number(form.price) < 0 || !Number.isFinite(Number(form.price))) {
      setErrorMessage("Please enter a valid product price.");
      return;
    }

    if (!Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) {
      setErrorMessage("Stock quantity must be a non-negative whole number.");
      return;
    }

    if (selectedImages.length === 0) {
      setErrorMessage("Please upload at least one product image.");
      return;
    }

    try {
      setLoading(true);

      // Step 1: Upload the selected images.
      const uploadResponse =
        await uploadProductImagesForCreation(selectedImages);

      // Step 2: Extract the uploaded image objects.
      const uploadedImages = Array.isArray(uploadResponse)
        ? uploadResponse
        : uploadResponse?.images;

      if (!Array.isArray(uploadedImages) || uploadedImages.length === 0) {
        throw new Error(
          "Image upload completed, but no image data was returned.",
        );
      }

      // Step 3: Normalize the image data for the backend.
      const images = uploadedImages
        .map((image: any) => {
          if (typeof image === "string") {
            return {
              url: image,
              publicId: null,
            };
          }

          const url =
            image?.url ||
            image?.secure_url ||
            image?.secureUrl ||
            image?.imageUrl;

          return {
            url,
            publicId: image?.publicId || image?.public_id || null,
          };
        })
        .filter(
          (image: { url?: string | null }) =>
            typeof image.url === "string" && image.url.trim() !== "",
        );

      if (images.length === 0) {
        throw new Error(
          "The upload endpoint returned image data, but no valid image URL was found.",
        );
      }

      // Step 4: Prepare the product payload.
      const productPayload = {
        title: form.title.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        categoryId: Number(form.categoryId),
        stock: Number(form.stock),
        colors,
        imageUrl: images[0].url,
        images,
      };

      // Step 5: Create the product.
      await createProduct(productPayload);

      // Step 6: Redirect after successful creation.
      router.push("/dashboard/seller/products");
    } catch (error) {
      console.error("Failed to create product:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to create product. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SellerHeroCard
          eyebrow="Seller Center"
          title="Add New Product"
          description="Showcase your product with clear details, accurate pricing, and quality images."
          icon={PackagePlus}
        />

        <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-8 p-5 sm:p-8">
            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {errorMessage}
              </div>
            )}

            <div className="grid gap-8 lg:grid-cols-2">
              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="title"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Product title <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="title"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Premium Leather Backpack"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Description <span className="text-red-500">*</span>
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={5}
                    placeholder="Describe the product, its features, condition, and other useful details..."
                    required
                    className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="price"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Price (GH₵) <span className="text-red-500">*</span>
                    </label>

                    <input
                      id="price"
                      name="price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="0.00"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="stock"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Stock quantity <span className="text-red-500">*</span>
                    </label>

                    <input
                      id="stock"
                      name="stock"
                      type="number"
                      min="0"
                      step="1"
                      value={form.stock}
                      onChange={handleChange}
                      placeholder="0"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="categoryId"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Category <span className="text-red-500">*</span>
                  </label>

                  <select
                    id="categoryId"
                    name="categoryId"
                    value={form.categoryId}
                    onChange={handleChange}
                    disabled={loadingCategories}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:bg-slate-50"
                  >
                    <option value="">
                      {loadingCategories
                        ? "Loading categories..."
                        : "Select category"}
                    </option>

                    {categories.map((category: any) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label className="block text-sm font-semibold text-slate-700">
                      Product images <span className="text-red-500">*</span>
                    </label>

                    <span className="text-xs font-medium text-slate-500">
                      {selectedImages.length}/6 images
                    </span>
                  </div>

                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3 sm:p-4">
                    <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-7 text-center transition hover:border-emerald-300 hover:bg-emerald-50/40">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50">
                        <Upload size={22} className="text-emerald-700" />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Upload product images
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          JPG, PNG, or WebP
                          <br />
                          Maximum 5MB per image, up to 6 images
                        </p>
                      </div>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        disabled={selectedImages.length >= 6 || loading}
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Use clear, well-lit images to help customers understand what
                    you are selling.
                  </p>
                </div>

                {imagePreviews.length > 0 && (
                  <div>
                    <h2 className="mb-3 text-sm font-semibold text-slate-700">
                      Image previews
                    </h2>

                    <div className="grid grid-cols-3 gap-3">
                      {imagePreviews.map((preview, index) => (
                        <div
                          key={`${preview}-${index}`}
                          className="group relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
                        >
                          <Image
                            src={preview}
                            alt={`Product image ${index + 1}`}
                            fill
                            unoptimized
                            className="object-contain p-1"
                            sizes="(max-width: 640px) 30vw, 150px"
                          />

                          <span className="absolute bottom-2 left-2 rounded-md bg-slate-900/70 px-2 py-1 text-[10px] font-semibold text-white">
                            Image {index + 1}
                          </span>

                          <button
                            type="button"
                            onClick={() => removeSelectedImage(index)}
                            disabled={loading}
                            aria-label={`Remove image ${index + 1}`}
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <X size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="colorInput"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Available colors
                    <span className="ml-2 font-normal text-slate-400">
                      (Optional)
                    </span>
                  </label>

                  <div className="flex gap-2">
                    <input
                      id="colorInput"
                      value={colorInput}
                      onChange={(e) => setColorInput(e.target.value)}
                      onKeyDown={handleColorKeyDown}
                      placeholder="e.g. Black, White, Navy Blue"
                      disabled={loading}
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 disabled:bg-slate-50"
                    />

                    <Button
                      type="button"
                      onClick={addColor}
                      variant="special"
                      disabled={!colorInput.trim() || loading}
                      aria-label="Add color"
                      className="w-auto shrink-0 px-4"
                    >
                      <Plus size={17} />
                    </Button>
                  </div>

                  {colors.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {colors.map((color) => (
                        <span
                          key={color}
                          className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 py-1.5 pl-3 pr-1.5 text-xs font-semibold text-emerald-800"
                        >
                          {color}

                          <button
                            type="button"
                            onClick={() => removeColor(color)}
                            disabled={loading}
                            aria-label={`Remove ${color}`}
                            className="flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-emerald-100 hover:text-red-600 disabled:opacity-50"
                          >
                            <X size={13} />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-slate-500">
                      Add the available colors customers can choose from.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={loading}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="special"
                disabled={loading || loadingCategories}
                className="w-full sm:w-auto"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Check size={16} />
                    Publish Product
                  </>
                )}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
