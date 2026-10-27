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
  getMyProductById,
  updateProduct,
  uploadProductImages,
  deleteProductImage,
  setPrimaryProductImage,
} from "@/features/product/services/prod";

import { useCategories } from "@/features/category/hooks/useCategories";
import { Button } from "@/components/ui";
import SellerHeroCard from "@/components/cards/sellerHeroCard";
import { getImageUrl } from "@/lib/imageUrl";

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
  status: "PENDING" | "APPROVED" | "REJECTED";
  pendingRevision?: boolean;
  revisionId?: number;
  images?: ProductImage[];
  imageUrl?: string | null;
};

type ProductStatus =
  | "APPROVED"
  | "PENDING"
  | "REJECTED"
  | "OUT_OF_STOCK"
  | "CHANGES_PENDING";

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();

  const productId = Number(params.id);

  const { data: categories = [], isLoading: loadingCategories } =
    useCategories();

  const [images, setImages] = useState<ProductImage[]>([]);
  const [selectedImages, setSelectedImages] = useState<SelectedImage[]>([]);

  const [productStatus, setProductStatus] = useState<ProductStatus>("PENDING");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [deletingImageId, setDeletingImageId] = useState<number | null>(null);
  const [settingPrimaryId, setSettingPrimaryId] = useState<number | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    categoryId: "",
    stock: "",
  });

  const fetchProduct = async () => {
    const productData = (await getMyProductById(productId)) as Product;

    setImages(productData.images || []);

    setForm({
      title: productData.title,
      description: productData.description,
      price: String(productData.price),
      categoryId: String(productData.categoryId),
      stock: String(productData.stock),
    });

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

    return productData;
  };

  useEffect(() => {
    let cancelled = false;

    const loadProduct = async () => {
      try {
        const productData = (await getMyProductById(productId)) as Product;

        if (cancelled) return;

        setImages(productData.images || []);

        setForm({
          title: productData.title,
          description: productData.description,
          price: String(productData.price),
          categoryId: String(productData.categoryId),
          stock: String(productData.stock),
        });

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

    if (!form.categoryId) {
      alert("Please select a category.");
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

      // Image uploads must be handled as pending revision images by the backend
      // when the live product has already been approved.
      if (selectedImages.length > 0) {
        await uploadProductImages(
          productId,
          selectedImages.map((image) => image.file),
        );
      }

      // Retrieve the current image selection after uploads.
      const updatedProduct = (await getMyProductById(productId)) as Product;
      const updatedImages = updatedProduct.images || [];

      const primaryImage =
        updatedImages.find((image) => image.isPrimary)?.url ||
        updatedImages[0]?.url ||
        updatedProduct.imageUrl ||
        "";

      // Stock updates should be applied immediately by the backend.
      // Other changes to an approved product should remain pending until review.
      const result = await updateProduct(productId, {
        title: form.title.trim(),
        description: form.description.trim(),
        price,
        categoryId: Number(form.categoryId),
        imageUrl: primaryImage,
        stock,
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

      <SellerHeroCard
        eyebrow="Product Management"
        title="Edit Product"
        description="Update your product details, manage photos, adjust pricing, and maintain your inventory."
        icon={Package}
      />

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <ImagePlus size={19} className="text-emerald-700" />
                      <h2 className="font-bold text-slate-900">
                        Product Images
                      </h2>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      Manage your product photos and choose a primary image.
                      Changes to approved products require admin approval.
                    </p>
                  </div>

                  <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                    {images.length + selectedImages.length}/6
                  </span>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {images.map((image) => (
                    <div
                      key={image.id}
                      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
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
                          <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                            <Star size={11} className="fill-current" />
                            Primary
                          </div>
                        )}

                        {!image.isPrimary && (
                          <button
                            type="button"
                            onClick={() => handleSetPrimary(image.id)}
                            disabled={settingPrimaryId === image.id || saving}
                            className="absolute bottom-2.5 left-2.5 right-2.5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/95 px-2 py-2 text-xs font-bold text-slate-700 opacity-100 shadow-sm backdrop-blur-sm transition hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 sm:opacity-0 sm:group-hover:opacity-100"
                          >
                            {settingPrimaryId === image.id ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Star size={13} />
                            )}

                            {settingPrimaryId === image.id
                              ? "Setting..."
                              : "Make Primary"}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteImage(image.id)}
                          disabled={deletingImageId === image.id || saving}
                          aria-label="Delete image"
                          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-500 opacity-100 shadow-sm backdrop-blur-sm transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60 sm:opacity-0 sm:group-hover:opacity-100"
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
                      className="group relative overflow-hidden rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/30"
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

                        <div className="absolute left-2.5 top-2.5 rounded-full bg-emerald-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                          New
                        </div>

                        <button
                          type="button"
                          onClick={() => removeSelectedImage(index)}
                          disabled={saving}
                          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-500 shadow-sm backdrop-blur-sm transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
                          aria-label="Remove selected image"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    </div>
                  ))}

                  {images.length + selectedImages.length < 6 && (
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
                        disabled={saving}
                        onChange={handleImageSelection}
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
                    You can upload up to 6 images. For approved products, image
                    changes must remain pending until an admin approves them.
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5">
                <h2 className="font-bold text-slate-900">
                  Product Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Give customers the information they need to understand your
                  product.
                </p>
              </div>

              <div className="space-y-5">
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
                    className="block w-full rounded-lg border border-slate-200 p-3 focus:outline-none focus:ring-2 focus:ring-black max-[350px]:p-1 max-[350px]:placeholder:text-sm"
                    required
                  />
                </div>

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

          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5">
                <h2 className="font-bold text-slate-900">
                  Pricing & Inventory
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Manage your product price and available stock.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="price"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Price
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
                    className="block w-full rounded-lg border border-slate-200 p-3 focus:outline-none focus:ring-2 focus:ring-black max-[350px]:p-1 max-[350px]:placeholder:text-sm"
                    required
                  />
                </div>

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
                    disabled={loadingCategories || saving}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-5 text-sm text-slate-900 outline-none transition focus:ring-2 focus:ring-black disabled:cursor-not-allowed disabled:bg-slate-50"
                    required
                  >
                    <option value="">
                      {loadingCategories
                        ? "Loading categories..."
                        : "Select category"}
                    </option>

                    {categories.map((category: Category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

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
                    step="1"
                    value={form.stock}
                    onChange={handleChange}
                    placeholder="0"
                    className="block w-full rounded-lg border border-slate-200 p-3 focus:outline-none focus:ring-2 focus:ring-black max-[350px]:p-1 max-[350px]:placeholder:text-sm"
                    required
                  />

                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Stock changes should take effect immediately. Other changes
                    to approved products require admin approval.
                  </p>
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

              <div className="mt-4 rounded-xl bg-white/70 p-3">
                <p className="text-xs leading-5 text-slate-600">
                  <span className="font-semibold text-slate-800">
                    Approval is managed by admins.
                  </span>{" "}
                  Sellers cannot manually make a product available. Changes to
                  an approved product should not replace the live listing until
                  the admin approves them.
                </p>
              </div>
            </section>

            <section className="rounded-2xl bg-slate-900 p-5 text-white shadow-sm sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600">
                  <Save size={19} />
                </div>

                <div>
                  <h2 className="font-bold">
                    {productStatus === "APPROVED" ||
                    productStatus === "CHANGES_PENDING"
                      ? "Submit your changes?"
                      : "Ready to save your changes?"}
                  </h2>

                  <p className="mt-1 text-sm leading-5 text-slate-400">
                    {productStatus === "APPROVED" ||
                    productStatus === "CHANGES_PENDING"
                      ? "Your edits will require admin approval before they appear on the live product."
                      : "Save your updated product information."}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-col justify-end gap-2 sm:flex-row">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => router.back()}
                  disabled={saving}
                  className="w-auto text-white"
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  disabled={saving}
                  variant="special"
                  className="w-auto"
                >
                  {saving ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      {productStatus === "APPROVED" ||
                      productStatus === "CHANGES_PENDING"
                        ? "Submit for Review"
                        : "Save Changes"}
                    </>
                  )}
                </Button>
              </div>
            </section>
          </div>
        </div>
      </form>
    </main>
  );
}
