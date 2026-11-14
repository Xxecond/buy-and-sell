"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import type {
  ProductGender,
  ProductAgeGroup,
  ProductCondition,
} from "@/features/product/types";
import {
  ArrowLeft,
  Check,
  Clock3,
  ImagePlus,
  Loader2,
  Package,
  Star,
  Trash2,
  Upload,
  X,
  ChevronDown,
  Info,
  Tag,
  Wallet,
  Boxes,
  SlidersHorizontal,
  Plus,
} from "lucide-react";

import {
  getMyProductById,
  updateProduct,
  uploadProductImages,
  deleteProductImage,
  setPrimaryProductImage,
} from "@/features/product/services/prod";

import { useCategories } from "@/features/category/hooks/useCategories";
import { useCategoryHierarchy } from "@/features/category/hooks/useCategoryHierarchy";
import type { CategoryNode } from "@/features/category/types";
import SellerHeroCard from "@/components/cards/sellerHeroCard";
import { getImageUrl } from "@/lib/imageUrl";
import SaveChangesCard from "@/components/cards/SaveCard";
import { Button } from "@/components/ui";

type ProductImage = {
  id: number;
  url: string;
  publicId?: string | null;
  sortOrder: number;
  isPrimary: boolean;
  isRevisionUpload?: boolean;
};

type SelectedImage = {
  file: File;
  preview: string;
};

type Product = {
  id: number;
  title: string;
  description: string;
  price: number | string;
  categoryId: number;
  stock: number;
  available: boolean;
  status: "PENDING" | "APPROVED" | "REJECTED";
  pendingRevision?: boolean;
  revisionId?: number;
  images?: ProductImage[];
  imageUrl?: string | null;
  gender?: ProductGender | null;
  ageGroup?: ProductAgeGroup | null;
  brand?: string | null;
  sizes?: string[];
  material?: string | null;
  condition?: ProductCondition | null;
};

type ProductStatus =
  | "APPROVED"
  | "PENDING"
  | "REJECTED"
  | "OUT_OF_STOCK"
  | "CHANGES_PENDING";

const inputClass =
  "block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const productId = Number(params.id);

  const { data: categories = [], isLoading: loadingCategories } =
    useCategories();

  const { mainCategories, getSubcategories } = useCategoryHierarchy(
    categories as CategoryNode[],
  );

  const [images, setImages] = useState<ProductImage[]>([]);
  const [selectedImages, setSelectedImages] = useState<SelectedImage[]>([]);

  const [productStatus, setProductStatus] = useState<ProductStatus>("PENDING");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [deletingImageId, setDeletingImageId] = useState<number | null>(null);
  const [settingPrimaryId, setSettingPrimaryId] = useState<number | null>(null);

  const [sizes, setSizes] = useState<string[]>([]);
  const [sizeInput, setSizeInput] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    categoryId: "",
    stock: "",
    gender: "",
    ageGroup: "",
    brand: "",
    material: "",
    condition: "",
  });

  const [selectedMainCategoryId, setSelectedMainCategoryId] = useState("");
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState("");

  const availableSubcategories = selectedMainCategoryId
    ? getSubcategories(selectedMainCategoryId)
    : [];

  const updateProductState = (productData: Product) => {
    setImages(productData.images || []);

    setForm({
      title: productData.title,
      description: productData.description,
      price: String(productData.price),
      categoryId: String(productData.categoryId),
      stock: String(productData.stock),
      gender: productData.gender || "",
      ageGroup: productData.ageGroup || "",
      brand: productData.brand || "",
      material: productData.material || "",
      condition: productData.condition || "",
    });

    setSizes(productData.sizes || []);

    if (productData.pendingRevision) {
      setProductStatus("CHANGES_PENDING");
    } else if (productData.status === "REJECTED") {
      setProductStatus("REJECTED");
    } else if (productData.status === "PENDING") {
      setProductStatus("PENDING");
    } else if (Number(productData.stock) <= 0) {
      setProductStatus("OUT_OF_STOCK");
    } else {
      setProductStatus("APPROVED");
    }
  };

  const fetchProduct = async () => {
    const productData = (await getMyProductById(productId)) as Product;
    updateProductState(productData);
    return productData;
  };

  useEffect(() => {
    let cancelled = false;

    const loadProduct = async () => {
      try {
        const productData = (await getMyProductById(productId)) as Product;

        if (cancelled) return;

        updateProductState(productData);
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load product:", error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (Number.isInteger(productId) && productId > 0) {
      loadProduct();
    } else {
      setLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [productId]);

  useEffect(() => {
    return () => {
      selectedImages.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });
    };
  }, [selectedImages]);

  useEffect(() => {
    if (!categories.length || !form.categoryId) return;

    const productCategoryId = form.categoryId;

    const parentCategory = mainCategories.find((category) =>
      getSubcategories(category.id).some(
        (subcategory) => String(subcategory.id) === productCategoryId,
      ),
    );

    if (parentCategory) {
      setSelectedMainCategoryId(String(parentCategory.id));
      setSelectedSubcategoryId(productCategoryId);
    }
  }, [categories.length, form.categoryId, getSubcategories, mainCategories]);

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

  const addSize = () => {
    const size = sizeInput.trim();

    if (!size) return;

    const alreadyExists = sizes.some(
      (existingSize) => existingSize.toLowerCase() === size.toLowerCase(),
    );

    if (alreadyExists) {
      setSizeInput("");
      return;
    }

    setSizes((current) => [...current, size]);
    setSizeInput("");
  };

  const removeSize = (sizeToRemove: string) => {
    setSizes((current) => current.filter((size) => size !== sizeToRemove));
  };

  const handleSizeKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSize();
    }
  };

  const handleImageSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    const totalImages = images.length + selectedImages.length + files.length;

    if (totalImages > 6) {
      alert("A product can have a maximum of 6 images.");
      e.target.value = "";
      return;
    }

    const invalidFile = files.find(
      (file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type),
    );

    if (invalidFile) {
      alert("Only JPG, PNG, and WebP images are allowed.");
      e.target.value = "";
      return;
    }

    const oversizedFile = files.find((file) => file.size > 5 * 1024 * 1024);

    if (oversizedFile) {
      alert("Each image must be 5MB or smaller.");
      e.target.value = "";
      return;
    }

    const newImages: SelectedImage[] = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setSelectedImages((current) => [...current, ...newImages]);
    e.target.value = "";
  };

  const removeSelectedImage = (index: number) => {
    setSelectedImages((current) => {
      const image = current[index];

      if (image) {
        URL.revokeObjectURL(image.preview);
      }

      return current.filter((_, imageIndex) => imageIndex !== index);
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
      await fetchProduct();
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
      await fetchProduct();
    } catch (error) {
      console.error("Failed to set primary image:", error);
      alert("Failed to set primary image.");
    } finally {
      setSettingPrimaryId(null);
    }
  };

  const handleCategorySelection = (
    mainCategoryId: string,
    subcategoryId = "",
  ) => {
    setSelectedMainCategoryId(mainCategoryId);
    setSelectedSubcategoryId(subcategoryId);

    setForm((current) => ({
      ...current,
      categoryId: subcategoryId,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title.trim()) {
      alert("Product title is required.");
      return;
    }

    if (!form.description.trim()) {
      alert("Product description is required.");
      return;
    }

    if (!selectedSubcategoryId || !form.categoryId) {
      alert("Please select a subcategory for your product.");
      return;
    }

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (form.price.trim() === "" || !Number.isFinite(price) || price < 0) {
      alert("Please enter a valid price.");
      return;
    }

    if (form.stock.trim() === "" || !Number.isInteger(stock) || stock < 0) {
      alert("Please enter a valid whole-number stock quantity.");
      return;
    }

    try {
      setSaving(true);

      if (selectedImages.length > 0) {
        await uploadProductImages(
          productId,
          selectedImages.map((image) => image.file),
        );
      }

      const updatedProduct = (await getMyProductById(productId)) as Product;

      const updatedImages = updatedProduct.images || [];

      const primaryImage =
        updatedImages.find((image) => image.isPrimary)?.url ||
        updatedImages[0]?.url ||
        updatedProduct.imageUrl ||
        "";

      const result = await updateProduct(productId, {
        title: form.title.trim(),
        description: form.description.trim(),
        price,
        categoryId: Number(form.categoryId),
        imageUrl: primaryImage,
        stock,

        gender: (form.gender || null) as ProductGender | null,
        ageGroup: (form.ageGroup || null) as ProductAgeGroup | null,
        brand: form.brand.trim() || null,
        sizes,
        material: form.material.trim() || null,
        condition: (form.condition || null) as ProductCondition | null,
      });

      selectedImages.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });

      setSelectedImages([]);

      if (
        result?.requiresApproval === true ||
        Boolean(result?.revision?.id) ||
        Boolean(result?.revisionId)
      ) {
        alert(
          "Your changes have been submitted for admin approval. Customers will continue seeing the approved version until your changes are approved.",
        );
      } else {
        alert("Product updated successfully.");
      }

      router.push("/dashboard/seller/products");
    } catch (error) {
      console.error("Failed to update product:", error);
      alert("Failed to update product. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const getStatusContent = () => {
    if (productStatus === "CHANGES_PENDING") {
      return {
        icon: <Clock3 size={19} />,
        title: "Changes awaiting approval",
        description:
          "Your product edits have been submitted for review. Customers will continue seeing the currently approved version until an admin approves your changes.",
        container: "border-blue-200 bg-blue-50",
        iconContainer: "bg-blue-100 text-blue-700",
        titleColor: "text-blue-900",
        descriptionColor: "text-blue-700",
      };
    }

    if (productStatus === "OUT_OF_STOCK") {
      return {
        icon: <Package size={19} />,
        title: "Out of stock",
        description:
          "This product is approved, but it currently has no stock available.",
        container: "border-amber-200 bg-amber-50",
        iconContainer: "bg-amber-100 text-amber-700",
        titleColor: "text-amber-900",
        descriptionColor: "text-amber-700",
      };
    }

    if (productStatus === "APPROVED") {
      return {
        icon: <Check size={19} />,
        title: "Product approved",
        description:
          "Your product is approved. Changes to its details will require admin approval before they appear publicly.",
        container: "border-emerald-200 bg-emerald-50",
        iconContainer: "bg-emerald-100 text-emerald-700",
        titleColor: "text-emerald-900",
        descriptionColor: "text-emerald-700",
      };
    }

    if (productStatus === "REJECTED") {
      return {
        icon: <X size={19} />,
        title: "Product rejected",
        description:
          "This product was rejected. Update its information and submit it for review again.",
        container: "border-red-200 bg-red-50",
        iconContainer: "bg-red-100 text-red-700",
        titleColor: "text-red-900",
        descriptionColor: "text-red-700",
      };
    }

    return {
      icon: <Clock3 size={19} />,
      title: "Pending admin approval",
      description:
        "This product is waiting for approval. It will not be visible to customers until it is approved.",
      container: "border-amber-200 bg-amber-50",
      iconContainer: "bg-amber-100 text-amber-700",
      titleColor: "text-amber-900",
      descriptionColor: "text-amber-700",
    };
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 h-5 w-36 animate-pulse rounded bg-slate-200" />
          <div className="mb-8 h-40 animate-pulse rounded-2xl bg-white" />
          <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="h-[650px] animate-pulse rounded-2xl bg-white" />
            <div className="h-[650px] animate-pulse rounded-2xl bg-white" />
          </div>
        </div>
      </main>
    );
  }

  const status = getStatusContent();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <button
          type="button"
          onClick={() => router.back()}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft size={17} />
          Back to Products
        </button>

        <div className="mb-8">
          <SellerHeroCard
            eyebrow="Product Management"
            title="Edit Product"
            description="Keep your listing accurate, attractive, and ready for customers."
            icon={Package}
          />
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_0.85fr]">
            <div className="space-y-6">
              <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <ImagePlus size={20} />
                    </div>

                    <div>
                      <h2 className="font-bold text-slate-900">
                        Product images
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Showcase your product clearly.
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                    {images.length + selectedImages.length} / 6 images
                  </span>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {images.map((image) => (
                      <div
                        key={image.id}
                        className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <div className="relative aspect-square">
                          <Image
                            src={getImageUrl(image.url)}
                            alt={form.title || "Product image"}
                            fill
                            sizes="(max-width: 640px) 50vw, 33vw"
                            className="object-cover transition duration-500 group-hover:scale-105"
                          />

                          {image.isPrimary && (
                            <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
                              <Star size={10} className="fill-current" />
                              Primary
                            </span>
                          )}

                          {!image.isPrimary && (
                            <button
                              type="button"
                              onClick={() => handleSetPrimary(image.id)}
                              disabled={settingPrimaryId === image.id || saving}
                              className="absolute bottom-2 left-2 right-2 flex items-center justify-center gap-1.5 rounded-lg bg-white/95 px-2 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-60 sm:opacity-0 sm:group-hover:opacity-100"
                            >
                              {settingPrimaryId === image.id ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                <Star size={13} />
                              )}
                              Make primary
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDeleteImage(image.id)}
                            disabled={deletingImageId === image.id || saving}
                            aria-label="Delete image"
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60 sm:opacity-0 sm:group-hover:opacity-100"
                          >
                            {deletingImageId === image.id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Trash2 size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}

                    {selectedImages.map((image, index) => (
                      <div
                        key={`${image.file.name}-${index}`}
                        className="group relative overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50"
                      >
                        <div className="relative aspect-square">
                          <Image
                            src={image.preview}
                            alt={`New image ${index + 1}`}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 50vw, 33vw"
                            className="object-cover"
                          />

                          <span className="absolute left-2 top-2 rounded-full bg-emerald-700 px-2.5 py-1 text-[10px] font-bold text-white">
                            New
                          </span>

                          <button
                            type="button"
                            onClick={() => removeSelectedImage(index)}
                            disabled={saving}
                            aria-label="Remove selected image"
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    ))}

                    {images.length + selectedImages.length < 6 && (
                      <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-4 text-center transition hover:border-emerald-400 hover:bg-emerald-50/50">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm transition group-hover:text-emerald-700">
                          <Upload size={19} />
                        </div>

                        <span className="mt-3 text-xs font-bold text-slate-700">
                          Add images
                        </span>

                        <span className="mt-1 text-[10px] text-slate-400">
                          JPG, PNG or WebP
                        </span>

                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          multiple
                          disabled={saving}
                          onChange={handleImageSelection}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5">
                    <Info
                      size={16}
                      className="mt-0.5 shrink-0 text-slate-400"
                    />

                    <p className="text-xs leading-5 text-slate-500">
                      Upload up to 6 images. Use clear, well-lit product photos.
                      Each image must be 5MB or smaller. The primary image
                      appears first in your listing.
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <Package size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Product information
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Describe what you are selling.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label htmlFor="title" className={labelClass}>
                      Product title
                    </label>

                    <input
                      id="title"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g. Classic Leather Watch"
                      className={inputClass}
                      required
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <label htmlFor="description" className={labelClass}>
                      Product description
                    </label>

                    <textarea
                      id="description"
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows={6}
                      placeholder="Describe the product, its condition, features, size, material and other important details."
                      className={`${inputClass} resize-y`}
                      required
                      disabled={saving}
                    />

                    <p className="mt-2 text-xs text-slate-400">
                      Include details that help customers make informed
                      purchasing decisions.
                    </p>
                  </div>
                </div>
              </section>
            </div>

            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                    <Wallet size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Pricing & inventory
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Set your price and stock quantity.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label htmlFor="price" className={labelClass}>
                      Price
                    </label>

                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                        GH₵
                      </span>

                      <input
                        id="price"
                        name="price"
                        type="number"
                        min="0"
                        step="0.01"
                        inputMode="decimal"
                        autoComplete="off"
                        value={form.price}
                        onChange={handleChange}
                        placeholder="0.00"
                        className={`${inputClass} pl-14`}
                        required
                        disabled={saving}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="stock" className={labelClass}>
                      Stock quantity
                    </label>

                    <div className="relative">
                      <Boxes
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        id="stock"
                        name="stock"
                        type="number"
                        min="0"
                        step="1"
                        inputMode="numeric"
                        autoComplete="off"
                        value={form.stock}
                        onChange={handleChange}
                        placeholder="0"
                        className={`${inputClass} pl-11`}
                        required
                        disabled={saving}
                      />
                    </div>

                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      Stock changes take effect immediately. Other changes to
                      approved products require admin approval.
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                    <Tag size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Product category
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Choose where your product belongs.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label htmlFor="mainCategory" className={labelClass}>
                      Main category
                    </label>

                    <div className="relative">
                      <select
                        id="mainCategory"
                        value={selectedMainCategoryId}
                        onChange={(event) =>
                          handleCategorySelection(event.target.value)
                        }
                        disabled={loadingCategories || saving}
                        className={`${inputClass} appearance-none pr-10`}
                      >
                        <option value="">
                          {loadingCategories
                            ? "Loading categories..."
                            : "Select main category"}
                        </option>

                        {mainCategories.map((category) => (
                          <option key={category.id} value={String(category.id)}>
                            {category.name}
                          </option>
                        ))}
                      </select>

                      <ChevronDown
                        size={17}
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="subcategoryId" className={labelClass}>
                      Subcategory
                    </label>

                    <div className="relative">
                      <select
                        id="subcategoryId"
                        value={selectedSubcategoryId}
                        onChange={(event) =>
                          handleCategorySelection(
                            selectedMainCategoryId,
                            event.target.value,
                          )
                        }
                        disabled={
                          !selectedMainCategoryId ||
                          availableSubcategories.length === 0 ||
                          loadingCategories ||
                          saving
                        }
                        className={`${inputClass} appearance-none pr-10`}
                      >
                        <option value="">
                          {!selectedMainCategoryId
                            ? "Select a main category first"
                            : availableSubcategories.length === 0
                              ? "No subcategories available"
                              : "Select subcategory"}
                        </option>

                        {availableSubcategories.map((subcategory) => (
                          <option
                            key={subcategory.id}
                            value={String(subcategory.id)}
                          >
                            {subcategory.name}
                          </option>
                        ))}
                      </select>

                      <ChevronDown
                        size={17}
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3.5">
                    <div className="flex items-start gap-2.5">
                      <Info
                        size={16}
                        className="mt-0.5 shrink-0 text-blue-600"
                      />

                      <p className="text-xs leading-5 text-blue-700">
                        Products must belong to a subcategory. Select a main
                        category first, then choose the appropriate subcategory.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                    <SlidersHorizontal size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Product attributes
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Additional product details (optional).
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label htmlFor="gender" className={labelClass}>
                      Gender
                    </label>

                    <select
                      id="gender"
                      name="gender"
                      value={form.gender}
                      onChange={handleChange}
                      disabled={saving}
                      className={inputClass}
                    >
                      <option value="">Select gender</option>
                      <option value="MEN">Men</option>
                      <option value="WOMEN">Women</option>
                      <option value="UNISEX">Unisex</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ageGroup" className={labelClass}>
                      Age group
                    </label>

                    <select
                      id="ageGroup"
                      name="ageGroup"
                      value={form.ageGroup}
                      onChange={handleChange}
                      disabled={saving}
                      className={inputClass}
                    >
                      <option value="">Select age group</option>
                      <option value="ADULT">Adult</option>
                      <option value="KIDS">Kids</option>
                      <option value="BABY">Baby</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="brand" className={labelClass}>
                      Brand
                    </label>

                    <input
                      id="brand"
                      name="brand"
                      value={form.brand}
                      onChange={handleChange}
                      placeholder="e.g. Nike, Adidas"
                      disabled={saving}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="material" className={labelClass}>
                      Material
                    </label>

                    <input
                      id="material"
                      name="material"
                      value={form.material}
                      onChange={handleChange}
                      placeholder="e.g. Leather, Cotton"
                      disabled={saving}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="condition" className={labelClass}>
                      Condition
                    </label>

                    <select
                      id="condition"
                      name="condition"
                      value={form.condition}
                      onChange={handleChange}
                      disabled={saving}
                      className={inputClass}
                    >
                      <option value="">Select condition</option>
                      <option value="NEW">New</option>
                      <option value="LIKE_NEW">Like new</option>
                      <option value="GOOD">Good</option>
                      <option value="FAIR">Fair</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="sizeInput" className={labelClass}>
                      Available sizes
                    </label>

                    <div className="flex items-center gap-2">
                      <input
                        id="sizeInput"
                        value={sizeInput}
                        onChange={(e) => setSizeInput(e.target.value)}
                        onKeyDown={handleSizeKeyDown}
                        placeholder="e.g. S, M, L, XL"
                        disabled={saving}
                        className={inputClass}
                      />

                      <Button
                        type="button"
                        onClick={addSize}
                        variant="special"
                        disabled={!sizeInput.trim() || saving}
                        aria-label="Add size"
                        className="h-11 w-11 shrink-0 p-0"
                      >
                        <Plus size={18} />
                      </Button>
                    </div>

                    {sizes.length > 0 ? (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {sizes.map((size) => (
                          <span
                            key={size}
                            className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 py-1.5 pl-3 pr-1.5 text-xs font-semibold text-emerald-800"
                          >
                            {size}

                            <button
                              type="button"
                              onClick={() => removeSize(size)}
                              disabled={saving}
                              aria-label={`Remove size ${size}`}
                              className="flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-emerald-100 hover:text-red-600 disabled:opacity-50"
                            >
                              <X size={13} />
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-slate-500">
                        No sizes added yet.
                      </p>
                    )}
                  </div>
                </div>
              </section>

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
                    <h2 className={`font-bold ${status.titleColor}`}>
                      {status.title}
                    </h2>

                    <p
                      className={`mt-1 text-sm leading-5 ${status.descriptionColor}`}
                    >
                      {status.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-white/70 p-3.5">
                  <p className="text-xs leading-5 text-slate-600">
                    <span className="font-semibold text-slate-800">
                      Admin approval
                    </span>{" "}
                    is required for changes to approved product details. Sellers
                    cannot manually approve their own listings.
                  </p>
                </div>
              </section>

              <SaveChangesCard
                title={
                  productStatus === "APPROVED" ||
                  productStatus === "CHANGES_PENDING"
                    ? "Submit your changes?"
                    : "Ready to save?"
                }
                description={
                  productStatus === "APPROVED" ||
                  productStatus === "CHANGES_PENDING"
                    ? "Your edits will require admin approval before appearing on the live listing."
                    : "Save your updated product information."
                }
                primaryLabel={
                  productStatus === "APPROVED" ||
                  productStatus === "CHANGES_PENDING"
                    ? "Submit for Review"
                    : "Save Changes"
                }
                onPrimaryAction={() => {
                  document.querySelector("form")?.requestSubmit();
                }}
                onCancel={() => router.back()}
                loading={saving}
              />
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
