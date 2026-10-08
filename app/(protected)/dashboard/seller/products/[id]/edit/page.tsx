"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  Check,
  Clock3,
  ImagePlus,
  Loader2,
  Package,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";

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

type SelectedImage = {
  file: File;
  preview: string;
};

type Category = {
  id: number;
  name: string;
};

type Product = {
  id: number;
  title: string;
  description: string;
  price: number | string;
  categoryId: number;
  stock: number;
  available: boolean;
  images?: ProductImage[];
  imageUrl?: string | null;
};

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();

  const productId = Number(params.id);

  const [categories, setCategories] = useState<Category[]>([]);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [selectedImages, setSelectedImages] = useState<SelectedImage[]>([]);

  const [productStatus, setProductStatus] = useState<
    "APPROVED" | "PENDING" | "OUT_OF_STOCK"
  >("PENDING");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [deletingImageId, setDeletingImageId] = useState<number | null>(
    null,
  );

  const [settingPrimaryId, setSettingPrimaryId] = useState<number | null>(
    null,
  );

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    categoryId: "",
    stock: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productData, categoriesData] = await Promise.all([
          getProductById(productId),
          getAllCategories(),
        ]);

        const product = productData as Product;

        setCategories(categoriesData);

        setImages(product.images || []);

        setForm({
          title: product.title,
          description: product.description,
          price: String(product.price),
          categoryId: String(product.categoryId),
          stock: String(product.stock),
        });

        if (Number(product.stock) <= 0) {
          setProductStatus("OUT_OF_STOCK");
        } else if (product.available) {
          setProductStatus("APPROVED");
        } else {
          setProductStatus("PENDING");
        }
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

  useEffect(() => {
    return () => {
      selectedImages.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });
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

  const handleImageSelection = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    const totalImages =
      images.length + selectedImages.length + files.length;

    if (totalImages > 6) {
      alert("A product can have a maximum of 6 images.");
      e.target.value = "";
      return;
    }

    const invalidFile = files.find(
      (file) =>
        ![
          "image/jpeg",
          "image/png",
          "image/webp",
        ].includes(file.type),
    );

    if (invalidFile) {
      alert("Only JPG, PNG, and WebP images are allowed.");
      e.target.value = "";
      return;
    }

    const oversizedFile = files.find(
      (file) => file.size > 5 * 1024 * 1024,
    );

    if (oversizedFile) {
      alert("Each image must be 5MB or smaller.");
      e.target.value = "";
      return;
    }

    const newImages: SelectedImage[] = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setSelectedImages((current) => [
      ...current,
      ...newImages,
    ]);

    e.target.value = "";
  };

  const removeSelectedImage = (index: number) => {
    setSelectedImages((current) => {
      const image = current[index];

      if (image) {
        URL.revokeObjectURL(image.preview);
      }

      return current.filter(
        (_, imageIndex) => imageIndex !== index,
      );
    });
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

      const product = (await getProductById(
        productId,
      )) as Product;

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
      setSettingPrimaryId(imageId);

      await setPrimaryProductImage(imageId);

      const product = (await getProductById(
        productId,
      )) as Product;

      setImages(product.images || []);
    } catch (error) {
      console.error("Failed to set primary image:", error);
      alert("Failed to set primary image.");
    } finally {
      setSettingPrimaryId(null);
    }
  };

  const handleSubmit = async (
    e: React.FormEvent,
  ) => {
    e.preventDefault();

    if (!form.title.trim()) {
      alert("Product title is required.");
      return;
    }

    if (!form.description.trim()) {
      alert("Product description is required.");
      return;
    }

    if (!form.categoryId) {
      alert("Please select a category.");
      return;
    }

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (Number.isNaN(price) || price < 0) {
      alert("Please enter a valid price.");
      return;
    }

    if (Number.isNaN(stock) || stock < 0) {
      alert("Please enter a valid stock quantity.");
      return;
    }

    try {
      setSaving(true);

      /*
       * Upload newly selected images first.
       */
      if (selectedImages.length > 0) {
        await uploadProductImages(
          productId,
          selectedImages.map(
            (image) => image.file,
          ),
        );
      }

      /*
       * Get the latest product images after
       * uploading the new ones.
       */
      const updatedProduct = (await getProductById(
        productId,
      )) as Product;

      const updatedImages =
        updatedProduct.images || [];

      const primaryImage =
        updatedImages.find(
          (image) => image.isPrimary,
        )?.url ||
        updatedImages[0]?.url ||
        "";

      /*
       * IMPORTANT:
       *
       * We intentionally do NOT send `available`
       * here.
       *
       * Product approval is controlled by the
       * admin, not the seller.
       */
      await updateProduct(productId, {
        title: form.title.trim(),
        description: form.description.trim(),
        price,
        categoryId: Number(form.categoryId),
        imageUrl: primaryImage,
        stock,
      });

      /*
       * Clean up local preview URLs.
       */
      selectedImages.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });

      setSelectedImages([]);

      router.push(
        "/dashboard/seller/products",
      );
    } catch (error) {
      console.error(
        "Failed to update product:",
        error,
      );

      alert(
        "Failed to update product. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const getStatusContent = () => {
    if (productStatus === "OUT_OF_STOCK") {
      return {
        icon: <Package size={19} />,
        title: "Out of stock",
        description:
          "This product is approved, but it currently has no stock available.",
        container:
          "border-amber-200 bg-amber-50",
        iconContainer:
          "bg-amber-100 text-amber-700",
        titleColor:
          "text-amber-900",
        descriptionColor:
          "text-amber-700",
      };
    }

    if (productStatus === "APPROVED") {
      return {
        icon: <Check size={19} />,
        title: "Product approved",
        description:
          "Your product has been approved and is currently available to customers.",
        container:
          "border-emerald-200 bg-emerald-50",
        iconContainer:
          "bg-emerald-100 text-emerald-700",
        titleColor:
          "text-emerald-900",
        descriptionColor:
          "text-emerald-700",
      };
    }

    return {
      icon: <Clock3 size={19} />,
      title: "Pending admin approval",
      description:
        "This product is waiting for admin approval. It will not be visible to customers until it is approved.",
      container:
        "border-amber-200 bg-amber-50",
      iconContainer:
        "bg-amber-100 text-amber-700",
      titleColor:
        "text-amber-900",
      descriptionColor:
        "text-amber-700",
    };
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-6xl px-5 py-8 lg:px-8">
          <div className="mb-6 h-8 w-40 animate-pulse rounded-lg bg-slate-200" />

          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="h-[500px] animate-pulse rounded-2xl bg-white shadow-sm" />

            <div className="h-[500px] animate-pulse rounded-2xl bg-white shadow-sm" />
          </div>
        </div>
      </main>
    );
  }

  const status = getStatusContent();

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        {/* Back */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
          >
            <ArrowLeft size={17} />

            Back to Products
          </button>
        </div>

        {/* Header */}
        <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100">
              <Package
                size={27}
                className="text-emerald-700"
              />
            </div>

            <div>
              <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-700">
                Seller Center
              </p>

              <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Edit Product
              </h1>

              <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Update your product details, pricing,
                stock and images.
              </p>
            </div>
          </div>
        </section>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            {/* LEFT COLUMN */}
            <div className="space-y-6">
              {/* Images */}
              <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                <div className="border-b border-slate-100 p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <ImagePlus
                          size={19}
                          className="text-emerald-700"
                        />

                        <h2 className="font-bold text-slate-900">
                          Product Images
                        </h2>
                      </div>

                      <p className="mt-1 text-sm text-slate-500">
                        Manage your product photos
                        and choose a primary image.
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                      {images.length +
                        selectedImages.length}
                      /6
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {/* Existing images */}
                    {images.map((image) => (
                      <div
                        key={image.id}
                        className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
                      >
                        <div className="relative aspect-square">
                          <Image
                            src={getImageUrl(
                              image.url,
                            )}
                            alt={
                              form.title ||
                              "Product image"
                            }
                            fill
                            sizes="(max-width: 640px) 50vw, 33vw"
                            className="object-cover transition duration-500 group-hover:scale-105"
                          />

                          {image.isPrimary && (
                            <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                              <Star
                                size={11}
                                className="fill-current"
                              />

                              Primary
                            </div>
                          )}

                          {!image.isPrimary && (
                            <button
                              type="button"
                              onClick={() =>
                                handleSetPrimary(
                                  image.id,
                                )
                              }
                              disabled={
                                settingPrimaryId ===
                                image.id
                              }
                              className="absolute bottom-2.5 left-2.5 right-2.5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/95 px-2 py-2 text-xs font-bold text-slate-700 opacity-100 shadow-sm backdrop-blur-sm transition hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 sm:opacity-0 sm:group-hover:opacity-100"
                            >
                              {settingPrimaryId ===
                              image.id ? (
                                <Loader2
                                  size={13}
                                  className="animate-spin"
                                />
                              ) : (
                                <Star size={13} />
                              )}

                              {settingPrimaryId ===
                              image.id
                                ? "Setting..."
                                : "Make Primary"}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteImage(
                                image.id,
                              )
                            }
                            disabled={
                              deletingImageId ===
                              image.id
                            }
                            aria-label="Delete image"
                            className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-500 opacity-100 shadow-sm backdrop-blur-sm transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60 sm:opacity-0 sm:group-hover:opacity-100"
                          >
                            {deletingImageId ===
                            image.id ? (
                              <Loader2
                                size={14}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}

                    {/* New image previews */}
                    {selectedImages.map(
                      (image, index) => (
                        <div
                          key={`${image.file.name}-${index}`}
                          className="group relative overflow-hidden rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/30"
                        >
                          <div className="relative aspect-square">
                            <Image
                              src={image.preview}
                              alt={`New image ${
                                index + 1
                              }`}
                              fill
                              unoptimized
                              sizes="(max-width: 640px) 50vw, 33vw"
                              className="object-cover"
                            />

                            <div className="absolute left-2.5 top-2.5 rounded-full bg-emerald-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                              New
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                removeSelectedImage(
                                  index,
                                )
                              }
                              className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-500 shadow-sm backdrop-blur-sm transition hover:bg-red-50 hover:text-red-600"
                              aria-label="Remove selected image"
                            >
                              <X size={15} />
                            </button>
                          </div>
                        </div>
                      ),
                    )}

                    {/* Add images */}
                    {images.length +
                      selectedImages.length <
                      6 && (
                      <label className="group flex aspect-square cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-4 text-center transition hover:border-emerald-300 hover:bg-emerald-50/50">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm transition group-hover:bg-emerald-100">
                          <Upload
                            size={19}
                            className="text-slate-500 group-hover:text-emerald-700"
                          />
                        </div>

                        <span className="mt-3 text-xs font-bold text-slate-700 group-hover:text-emerald-700">
                          Add Images
                        </span>

                        <span className="mt-1 text-[10px] text-slate-400">
                          JPG, PNG or WebP
                        </span>

                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          multiple
                          onChange={
                            handleImageSelection
                          }
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  <div className="mt-4 rounded-xl bg-slate-50 p-3.5">
                    <p className="text-xs leading-5 text-slate-500">
                      <span className="font-semibold text-slate-700">
                        Image tips:
                      </span>{" "}
                      You can upload up to 6
                      images. Your primary image
                      will be used as the main
                      product photo throughout the
                      marketplace.
                    </p>
                  </div>
                </div>
              </section>

              {/* Product Information */}
              <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5">
                  <h2 className="font-bold text-slate-900">
                    Product Information
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Give customers the information
                    they need to understand your
                    product.
                  </p>
                </div>

                <div className="space-y-5">
                  {/* Title */}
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
                      placeholder="e.g. Classic Leather Watch"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                      required
                    />
                  </div>

                  {/* Description */}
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
                      rows={6}
                      placeholder="Describe the product, condition, features, size, material and anything else buyers should know."
                      className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                      required
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN */}
            <div className="space-y-6">
              {/* Pricing */}
              <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5">
                  <h2 className="font-bold text-slate-900">
                    Pricing & Inventory
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Manage your product price and
                    available stock.
                  </p>
                </div>

                <div className="space-y-5">
                  {/* Price */}
                  <div>
                    <label
                      htmlFor="price"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Price
                    </label>

                    <div className="relative">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">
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
                        placeholder="0.00"
                        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-14 pr-4 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                        required
                      />
                    </div>
                  </div>

                  {/* Category */}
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
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                      required
                    >
                      <option value="">
                        Select category
                      </option>

                      {categories.map(
                        (category) => (
                          <option
                            key={category.id}
                            value={category.id}
                          >
                            {category.name}
                          </option>
                        ),
                      )}
                    </select>
                  </div>

                  {/* Stock */}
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
                      placeholder="0"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                      required
                    />
                  </div>
                </div>
              </section>

              {/* Product Approval Status */}
              <section
                className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${status.container}`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${status.iconContainer}`}
                  >
                    {status.icon}
                  </div>

                  <div className="min-w-0">
                    <h2
                      className={`font-bold ${status.titleColor}`}
                    >
                      {status.title}
                    </h2>

                    <p
                      className={`mt-1 text-sm leading-5 ${status.descriptionColor}`}
                    >
                      {status.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-white/70 p-3">
                  <p className="text-xs leading-5 text-slate-600">
                    <span className="font-semibold text-slate-800">
                      Approval is managed by admins.
                    </span>{" "}
                    Sellers cannot manually make a
                    product available. This helps
                    keep the marketplace safe and
                    ensures products are reviewed
                    before being published.
                  </p>
                </div>
              </section>

              {/* Save */}
              <section className="rounded-2xl bg-slate-900 p-5 text-white shadow-sm sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600">
                    <Save size={19} />
                  </div>

                  <div>
                    <h2 className="font-bold">
                      Ready to save your changes?
                    </h2>

                    <p className="mt-1 text-sm leading-5 text-slate-400">
                      Your updated product
                      information will be saved to
                      your seller account.
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => router.back()}
                    disabled={saving}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-bold text-slate-200 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <Loader2
                          size={17}
                          className="animate-spin"
                        />

                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={17} />

                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </section>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}