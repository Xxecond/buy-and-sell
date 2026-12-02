"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Input } from "@/components/ui/input";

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

import { useCategories } from "@/features/category/hooks/useCategories";
import { useCategoryHierarchy } from "@/features/category/hooks/useCategoryHierarchy";
import type { CategoryNode } from "@/features/category/types";

import { useEditProduct } from "@/features/product/hooks/useEditProduct";

import SellerHeroCard from "@/components/cards/sellerHeroCard";
import SaveChangesCard from "@/components/cards/SaveCard";
import Modal from "@/components/ui/Modal";
import { Button } from "@/components/ui";
import { getImageUrl } from "@/lib/imageUrl";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

type ModalState = {
  message: string;
  singleButton: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
};

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

const initialForm = {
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
};

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();

  const productId = Number(params.id);

  const {
    productQuery,
    saveMutation,
    deleteImageMutation,
    primaryImageMutation,
  } = useEditProduct(productId);

  const product = productQuery.data as Product | undefined;

  const { data: categories = [], isLoading: loadingCategories } =
    useCategories();

  const { mainCategories, getSubcategories } = useCategoryHierarchy(
    categories as CategoryNode[],
  );

  const [images, setImages] = useState<ProductImage[]>([]);
  const [selectedImages, setSelectedImages] = useState<SelectedImage[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [sizeInput, setSizeInput] = useState("");

  const [productStatus, setProductStatus] = useState<ProductStatus>("PENDING");

  const [form, setForm] = useState(initialForm);

  const [selectedMainCategoryId, setSelectedMainCategoryId] = useState("");
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState("");

  const [modal, setModal] = useState<ModalState | null>(null);

  const previewRef = useRef<SelectedImage[]>([]);

  const saving = saveMutation.isPending;
  const deletingImageId = deleteImageMutation.isPending
    ? deleteImageMutation.variables
    : null;
  const settingPrimaryId = primaryImageMutation.isPending
    ? primaryImageMutation.variables
    : null;

  const availableSubcategories = useMemo(
    () =>
      selectedMainCategoryId ? getSubcategories(selectedMainCategoryId) : [],
    [selectedMainCategoryId, getSubcategories],
  );

  // Load product data into the form.
  useEffect(() => {
    if (!product) return;

    setImages(product.images || []);

    setForm({
      title: product.title,
      description: product.description,
      price: String(product.price),
      categoryId: String(product.categoryId),
      stock: String(product.stock),
      gender: product.gender || "",
      ageGroup: product.ageGroup || "",
      brand: product.brand || "",
      material: product.material || "",
      condition: product.condition || "",
    });

    setSizes(product.sizes || []);

    if (product.pendingRevision) {
      setProductStatus("CHANGES_PENDING");
    } else if (product.status === "REJECTED") {
      setProductStatus("REJECTED");
    } else if (product.status === "PENDING") {
      setProductStatus("PENDING");
    } else if (product.stock <= 0) {
      setProductStatus("OUT_OF_STOCK");
    } else {
      setProductStatus("APPROVED");
    }
  }, [product]);

  // Release preview URLs when the page unmounts.
  useEffect(() => {
    return () => {
      previewRef.current.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });
    };
  }, []);

  // Determine the current main category.
  useEffect(() => {
    if (!categories.length || !form.categoryId) return;

    const parentCategory = mainCategories.find((category) =>
      getSubcategories(category.id).some(
        (subcategory) => String(subcategory.id) === form.categoryId,
      ),
    );

    if (parentCategory) {
      setSelectedMainCategoryId(String(parentCategory.id));
      setSelectedSubcategoryId(form.categoryId);
    }
  }, [categories, form.categoryId, getSubcategories, mainCategories]);

  const updateSelectedImages = (next: SelectedImage[]) => {
    previewRef.current = next;
    setSelectedImages(next);
  };

  const showMessage = (message: string) => {
    setModal({
      message,
      singleButton: true,
      onConfirm: () => setModal(null),
    });
  };

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const addSize = () => {
    const size = sizeInput.trim();

    if (
      !size ||
      sizes.some((existing) => existing.toLowerCase() === size.toLowerCase())
    ) {
      setSizeInput("");
      return;
    }

    setSizes((current) => [...current, size]);
    setSizeInput("");
  };

  const removeSize = (size: string) => {
    setSizes((current) => current.filter((item) => item !== size));
  };

  const handleSizeKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addSize();
    }
  };

  const handleImageSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    const total = images.length + selectedImages.length + files.length;

    if (total > 6) {
      showMessage("You can upload a maximum of 6 images.");
      event.target.value = "";
      return;
    }

    const invalidFile = files.find(
      (file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type),
    );

    if (invalidFile) {
      showMessage("Only JPG, PNG, and WebP images are allowed.");
      event.target.value = "";
      return;
    }

    const oversizedFile = files.find((file) => file.size > 5 * 1024 * 1024);

    if (oversizedFile) {
      showMessage("Each image must be 5MB or smaller.");
      event.target.value = "";
      return;
    }

    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    updateSelectedImages([...selectedImages, ...newImages]);
    event.target.value = "";
  };

  const removeSelectedImage = (index: number) => {
    const image = selectedImages[index];

    if (image) {
      URL.revokeObjectURL(image.preview);
    }

    updateSelectedImages(
      selectedImages.filter((_, imageIndex) => imageIndex !== index),
    );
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

  const handleDeleteImage = (imageId: number) => {
    if (images.length <= 1) {
      showMessage("A product must have at least one image.");
      return;
    }

    setModal({
      message: "Are you sure you want to delete this image?",
      singleButton: false,
      onConfirm: async () => {
        setModal(null);

        try {
          await deleteImageMutation.mutateAsync(imageId);
          showMessage("Image deleted successfully.");
        } catch (error) {
          console.error("Failed to delete image:", error);
          showMessage("Failed to delete image. Please try again.");
        }
      },
      onCancel: () => setModal(null),
    });
  };

  const handleSetPrimary = async (imageId: number) => {
    try {
      await primaryImageMutation.mutateAsync(imageId);
      showMessage("Primary image updated.");
    } catch (error) {
      console.error("Failed to set primary image:", error);
      showMessage("Failed to update primary image.");
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.title.trim()) {
      showMessage("Product title is required.");
      return;
    }

    if (!form.description.trim()) {
      showMessage("Product description is required.");
      return;
    }

    if (!selectedSubcategoryId || !form.categoryId) {
      showMessage("Please select a product subcategory.");
      return;
    }

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (form.price.trim() === "" || !Number.isFinite(price) || price < 0) {
      showMessage("Enter a valid product price.");
      return;
    }

    if (form.stock.trim() === "" || !Number.isInteger(stock) || stock < 0) {
      showMessage("Enter a valid whole-number stock quantity.");
      return;
    }

    try {
      const result = await saveMutation.mutateAsync({
        files: selectedImages.map((image) => image.file),
        data: {
          title: form.title.trim(),
          description: form.description.trim(),
          price,
          categoryId: Number(form.categoryId),
          stock,
          gender: (form.gender || null) as ProductGender | null,
          ageGroup: (form.ageGroup || null) as ProductAgeGroup | null,
          brand: form.brand.trim() || null,
          sizes,
          material: form.material.trim() || null,
          condition: (form.condition || null) as ProductCondition | null,
          imageUrl: images.find((image) => image.isPrimary)?.url || "",
        },
      });

      previewRef.current.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });

      previewRef.current = [];
      setSelectedImages([]);

      const requiresApproval =
        result?.requiresApproval === true ||
        Boolean(result?.revision?.id) ||
        Boolean(result?.revisionId);

      showMessage(
        requiresApproval
          ? "Your changes have been submitted for admin approval."
          : "Product updated successfully.",
      );

      router.push("/dashboard/seller/products");
    } catch (error) {
      console.error("Failed to update product:", error);

      showMessage(
        error instanceof Error
          ? error.message
          : "Failed to update product. Please try again.",
      );
    }
  };

  const getStatusContent = () => {
    const statuses = {
      CHANGES_PENDING: {
        icon: <Clock3 size={19} />,
        title: "Changes awaiting approval",
        description: "Your submitted changes are being reviewed.",
        container: "border-blue-200 bg-blue-50",
        iconContainer: "bg-blue-100 text-blue-700",
        titleColor: "text-blue-900",
        descriptionColor: "text-blue-700",
      },
      OUT_OF_STOCK: {
        icon: <Package size={19} />,
        title: "Out of stock",
        description: "This product has no available stock.",
        container: "border-amber-200 bg-amber-50",
        iconContainer: "bg-amber-100 text-amber-700",
        titleColor: "text-amber-900",
        descriptionColor: "text-amber-700",
      },
      APPROVED: {
        icon: <Check size={19} />,
        title: "Product approved",
        description: "Changes to approved details require admin approval.",
        container: "border-emerald-200 bg-emerald-50",
        iconContainer: "bg-emerald-100 text-emerald-700",
        titleColor: "text-emerald-900",
        descriptionColor: "text-emerald-700",
      },
      REJECTED: {
        icon: <X size={19} />,
        title: "Product rejected",
        description: "Update the product and submit it for review again.",
        container: "border-red-200 bg-red-50",
        iconContainer: "bg-red-100 text-red-700",
        titleColor: "text-red-900",
        descriptionColor: "text-red-700",
      },
      PENDING: {
        icon: <Clock3 size={19} />,
        title: "Pending approval",
        description: "This product is waiting for admin approval.",
        container: "border-amber-200 bg-amber-50",
        iconContainer: "bg-amber-100 text-amber-700",
        titleColor: "text-amber-900",
        descriptionColor: "text-amber-700",
      },
    };

    return statuses[productStatus];
  };

  if (!Number.isInteger(productId) || productId <= 0) {
    return (
      <PageMessage
        message="Invalid product."
        onBack={() => router.push("/dashboard/seller/products")}
      />
    );
  }

  if (productQuery.isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
      </div>
    );
  }

  if (productQuery.isError || !product) {
    return (
      <PageMessage
        message="Unable to load this product."
        onBack={() => router.push("/dashboard/seller/products")}
      />
    );
  }

  const status = getStatusContent();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <button
          type="button"
          onClick={() => router.back()}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft size={17} />
          Back to products
        </button>

        <div className="mb-6">
          <SellerHeroCard
            eyebrow="Seller Center"
            title="Edit Product"
            description="Update your product listing."
            icon={Package}
          />
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_0.85fr]">
            <div className="space-y-6">
              {/* Images */}
              <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <ImagePlus className="text-emerald-700" size={20} />
                    <h2 className="font-bold text-slate-900">Product images</h2>
                  </div>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {images.length + selectedImages.length}/6
                  </span>
                </div>

                <div className="p-5">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {images.map((image) => (
                      <div
                        key={image.id}
                        className="group relative overflow-hidden rounded-xl border border-slate-200"
                      >
                        <div className="relative aspect-square">
                          <Image
                            src={getImageUrl(image.url)}
                            alt={form.title || "Product image"}
                            fill
                            sizes="(max-width: 640px) 50vw, 33vw"
                            className="object-cover"
                          />

                          {image.isPrimary && (
                            <span className="absolute left-2 top-2 rounded-full bg-emerald-700 px-2 py-1 text-[10px] font-bold text-white">
                              <Star
                                size={10}
                                className="mr-1 inline fill-current"
                              />
                              Primary
                            </span>
                          )}

                          {!image.isPrimary && (
                            <button
                              type="button"
                              onClick={() => handleSetPrimary(image.id)}
                              disabled={settingPrimaryId === image.id || saving}
                              className="absolute bottom-2 left-2 right-2 rounded-lg bg-white/95 px-2 py-2 text-xs font-semibold text-slate-700 shadow transition hover:text-emerald-700 disabled:opacity-50 sm:opacity-0 sm:group-hover:opacity-100"
                            >
                              {settingPrimaryId === image.id
                                ? "Updating..."
                                : "Make primary"}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDeleteImage(image.id)}
                            disabled={deletingImageId === image.id || saving}
                            aria-label="Delete image"
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-red-600 shadow transition hover:bg-red-50 disabled:opacity-50 sm:opacity-0 sm:group-hover:opacity-100"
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
                        key={image.preview}
                        className="group relative overflow-hidden rounded-xl border border-emerald-200"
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

                          <span className="absolute left-2 top-2 rounded-full bg-emerald-700 px-2 py-1 text-[10px] font-bold text-white">
                            New
                          </span>

                          <button
                            type="button"
                            onClick={() => removeSelectedImage(index)}
                            disabled={saving}
                            aria-label="Remove selected image"
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-red-600 shadow"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    ))}

                    {images.length + selectedImages.length < 6 && (
                      <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-500 transition hover:border-emerald-400 hover:bg-emerald-50">
                        <Upload size={22} />
                        <span className="mt-2 text-xs font-semibold">
                          Add images
                        </span>

                        <Input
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

                  <p className="mt-4 text-xs text-slate-500">
                    JPG, PNG or WebP · Max 5MB per image.
                  </p>
                </div>
              </section>

              {/* Product information */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <Package size={20} className="text-blue-700" />
                  <h2 className="font-bold text-slate-900">
                    Product information
                  </h2>
                </div>

                <div className="space-y-5">
                  <div>
                    <label htmlFor="title" className={labelClass}>
                      Product title
                    </label>
                    <Input
                      id="title"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      required
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <label htmlFor="description" className={labelClass}>
                      Description
                    </label>
                    <Textarea
                      id="description"
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows={4}
                      className=" resize-y"
                      required
                      disabled={saving}
                    />
                  </div>
                </div>
              </section>
            </div>

            <div className="space-y-6">
              {/* Pricing */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <Wallet size={20} className="text-amber-700" />
                  <h2 className="font-bold text-slate-900">
                    Pricing & inventory
                  </h2>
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
                      <Input
                        id="price"
                        name="price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.price}
                        onChange={handleChange}
                        className="pl-14"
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
                      <Input
                        id="stock"
                        name="stock"
                        type="number"
                        min="0"
                        step="1"
                        value={form.stock}
                        onChange={handleChange}
                        className="pl-11"
                        required
                        disabled={saving}
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Category */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <Tag size={20} className="text-purple-700" />
                  <h2 className="font-bold text-slate-900">Product category</h2>
                </div>

                <div className="space-y-5">
                  <div>
                    <label htmlFor="mainCategory" className={labelClass}>
                      Main category
                    </label>
                    <div className="relative">
                      <Select
                        value={selectedMainCategoryId}
                        onValueChange={handleCategorySelection}
                        disabled={loadingCategories || saving}
                      >
                        <SelectTrigger id="mainCategory" className="w-full">
                          <SelectValue placeholder="Select main category" />
                        </SelectTrigger>

                        <SelectContent>
                          {mainCategories.map((category) => (
                            <SelectItem
                              key={category.id}
                              value={String(category.id)}
                            >
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                      <Select
                        value={selectedSubcategoryId}
                        onValueChange={(value) =>
                          handleCategorySelection(selectedMainCategoryId, value)
                        }
                        disabled={
                          !selectedMainCategoryId ||
                          !availableSubcategories.length ||
                          loadingCategories ||
                          saving
                        }
                      >
                        <SelectTrigger id="subcategoryId" className="w-full">
                          <SelectValue placeholder="Select subcategory" />
                        </SelectTrigger>

                        <SelectContent>
                          {availableSubcategories.map((subcategory) => (
                            <SelectItem
                              key={subcategory.id}
                              value={String(subcategory.id)}
                            >
                              {subcategory.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <ChevronDown
                        size={17}
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Attributes */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <SlidersHorizontal size={20} className="text-indigo-700" />
                  <h2 className="font-bold text-slate-900">
                    Product attributes
                  </h2>
                </div>

                <div className="space-y-5">
                  <div>
                    <label htmlFor="gender" className={labelClass}>
                      Gender
                    </label>
                    <Select
                      value={form.gender}
                      onValueChange={(value) =>
                        handleChange({
                          target: {
                            name: "gender",
                            value,
                          },
                        } as React.ChangeEvent<HTMLSelectElement>)
                      }
                      disabled={saving}
                    >
                      <SelectTrigger id="gender" className="w-full">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="MEN">Men</SelectItem>
                        <SelectItem value="WOMEN">Women</SelectItem>
                        <SelectItem value="UNISEX">Unisex</SelectItem>
                      </SelectContent>
                    </Select>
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
                    <Input
                      id="brand"
                      name="brand"
                      value={form.brand}
                      onChange={handleChange}
                      placeholder="e.g. Nike, Adidas"
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <label htmlFor="material" className={labelClass}>
                      Material
                    </label>
                    <Input
                      id="material"
                      name="material"
                      value={form.material}
                      onChange={handleChange}
                      placeholder="e.g. Leather, Cotton"
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <label htmlFor="condition" className={labelClass}>
                      Condition
                    </label>
                    <Select
                      value={form.condition}
                      onValueChange={(value) =>
                        handleChange({
                          target: {
                            name: "condition",
                            value,
                          },
                        } as React.ChangeEvent<HTMLSelectElement>)
                      }
                      disabled={saving}
                    >
                      <SelectTrigger id="condition" className="w-full">
                        <SelectValue placeholder="Select condition" />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="NEW">New</SelectItem>
                        <SelectItem value="LIKE_NEW">Like new</SelectItem>
                        <SelectItem value="GOOD">Good</SelectItem>
                        <SelectItem value="FAIR">Fair</SelectItem>
                      </SelectContent>
                    </Select>{" "}
                  </div>

                  <div>
                    <label htmlFor="sizeInput" className={labelClass}>
                      Available sizes
                    </label>

                    <div className="flex gap-2">
                      <Input
                        id="sizeInput"
                        value={sizeInput}
                        onChange={(event) => setSizeInput(event.target.value)}
                        onKeyDown={handleSizeKeyDown}
                        placeholder="e.g. S, M, L, XL"
                        disabled={saving}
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

                    {sizes.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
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
                              className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-emerald-100 hover:text-red-600"
                            >
                              <X size={13} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* Product status */}
              <section className={`rounded-2xl border p-5 ${status.container}`}>
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${status.iconContainer}`}
                  >
                    {status.icon}
                  </div>

                  <div>
                    <h2 className={`font-bold ${status.titleColor}`}>
                      {status.title}
                    </h2>
                    <p className={`mt-1 text-sm ${status.descriptionColor}`}>
                      {status.description}
                    </p>
                  </div>
                </div>
              </section>

              <SaveChangesCard
                title="Save product"
                description="Your changes will be saved."
                primaryLabel={
                  productStatus === "APPROVED" ||
                  productStatus === "CHANGES_PENDING"
                    ? "Submit for review"
                    : "Save changes"
                }
                loadingLabel="Saving..."
                onPrimaryAction={() => {
                  document
                    .querySelector<HTMLFormElement>("form")
                    ?.requestSubmit();
                }}
                onCancel={() => router.back()}
                loading={saving}
              />
            </div>
          </div>
        </form>
      </div>

      {modal && (
        <Modal
          message={modal.message}
          singleButton={modal.singleButton}
          open={true}
          onConfirm={modal.onConfirm}
          onCancel={modal.onCancel}
        />
      )}
    </main>
  );
}

function PageMessage({
  message,
  onBack,
}: {
  message: string;
  onBack: () => void;
}) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 bg-slate-50">
      <Info className="h-9 w-9 text-slate-400" />
      <p className="font-medium text-slate-700">{message}</p>
      <Button onClick={onBack} variant="special">
        Back to products
      </Button>
    </div>
  );
}
