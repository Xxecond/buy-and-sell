"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Boxes,
  Check,
  Clock3,
  ImagePlus,
  Loader2,
  Package,
  Plus,
  SlidersHorizontal,
  Star,
  Tag,
  Trash2,
  Upload,
  Wallet,
  X,
} from "lucide-react";

import { Button } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Modal from "@/components/ui/Modal";
import SaveChangesCard from "@/components/cards/SaveCard";
import { getImageUrl } from "@/lib/imageUrl";
import { useCategories } from "@/features/category/hooks/useCategories";
import { useCategoryHierarchy } from "@/features/category/hooks/useCategoryHierarchy";
import type { CategoryNode } from "@/features/category/types";
import { useEditProduct } from "@/features/product/hooks/useEditProduct";
import type {
  ProductAgeGroup,
  ProductCondition,
  ProductGender,
} from "@/features/product/types";
import {
  editProductSchema,
  type EditProductFormValues,
} from "../schemas/schema";

export interface EditableProductImage {
  id: number;
  url: string;
  publicId?: string | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface EditableProduct {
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
  images?: EditableProductImage[];
  imageUrl?: string | null;
  gender?: ProductGender | null;
  ageGroup?: ProductAgeGroup | null;
  brand?: string | null;
  sizes?: string[];
  material?: string | null;
  condition?: ProductCondition | null;
}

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

interface EditProductFormProps {
  product: EditableProduct;
}

function getProductStatus(product: EditableProduct): ProductStatus {
  if (product.pendingRevision) return "CHANGES_PENDING";
  if (product.status === "REJECTED") return "REJECTED";
  if (product.status === "PENDING") return "PENDING";
  if (product.stock <= 0) return "OUT_OF_STOCK";
  return "APPROVED";
}

export function EditProductForm({ product }: EditProductFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const { saveMutation, deleteImageMutation, primaryImageMutation } =
    useEditProduct(product.id);

  const { data: categories = [], isLoading: loadingCategories } =
    useCategories();
  const { mainCategories, getSubcategories } = useCategoryHierarchy(
    categories as CategoryNode[],
  );

  const [sizeInput, setSizeInput] = useState("");
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [modal, setModal] = useState<ModalState | null>(null);

  const existingImages = product.images ?? [];
  const productStatus = getProductStatus(product);

  const initialMainCategoryId = useMemo(() => {
    const parent = mainCategories.find((category) =>
      getSubcategories(category.id).some(
        (sub) => String(sub.id) === String(product.categoryId),
      ),
    );
    return parent ? String(parent.id) : "";
  }, [categories, mainCategories, getSubcategories, product.categoryId]);

  const form = useForm<EditProductFormValues>({
    resolver: zodResolver(editProductSchema),
    defaultValues: {
      title: product.title,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      mainCategoryId: initialMainCategoryId,
      categoryId: String(product.categoryId),
      gender: product.gender ?? "",
      ageGroup: product.ageGroup ?? "",
      brand: product.brand ?? "",
      material: product.material ?? "",
      condition: product.condition ?? "",
      sizes: product.sizes ?? [],
      newImages: [],
      existingImageCount: existingImages.length,
    },
  });

  useEffect(() => {
    form.setValue("existingImageCount", existingImages.length, {
      shouldValidate: true,
    });
  }, [existingImages.length, form]);

  useEffect(() => {
    if (initialMainCategoryId) {
      form.setValue("mainCategoryId", initialMainCategoryId);
    }
  }, [initialMainCategoryId, form]);

  const watchedMainCategoryId = form.watch("mainCategoryId");
  const watchedNewImages = form.watch("newImages");
  const watchedSizes = form.watch("sizes");

  const availableSubcategories = useMemo(
    () =>
      watchedMainCategoryId ? getSubcategories(watchedMainCategoryId) : [],
    [watchedMainCategoryId, getSubcategories],
  );

  useEffect(() => {
    const urls = watchedNewImages.map((file) => URL.createObjectURL(file));
    setImagePreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [watchedNewImages]);

  const saving = saveMutation.isPending;
  const deletingImageId = deleteImageMutation.isPending
    ? deleteImageMutation.variables
    : null;
  const settingPrimaryId = primaryImageMutation.isPending
    ? primaryImageMutation.variables
    : null;

  const showMessage = (message: string, onDone?: () => void) => {
    setModal({
      message,
      singleButton: true,
      onConfirm: () => {
        setModal(null);
        onDone?.();
      },
    });
  };

  const addSize = () => {
    const trimmed = sizeInput.trim();
    if (
      !trimmed ||
      watchedSizes.some((s) => s.toLowerCase() === trimmed.toLowerCase())
    ) {
      setSizeInput("");
      return;
    }
    form.setValue("sizes", [...watchedSizes, trimmed]);
    setSizeInput("");
  };

  const removeSize = (size: string) => {
    form.setValue(
      "sizes",
      watchedSizes.filter((item) => item !== size),
    );
  };

  const handleNewImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const files = Array.from(input.files ?? []);
    input.value = "";
    if (!files.length) return;

    form.setValue("newImages", [...watchedNewImages, ...files], {
      shouldValidate: true,
    });
  };

  const removeNewImage = (index: number) => {
    form.setValue(
      "newImages",
      watchedNewImages.filter((_, i) => i !== index),
      { shouldValidate: true },
    );
  };

  const handleDeleteExistingImage = (imageId: number) => {
    if (existingImages.length <= 1) {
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
        } catch {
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
    } catch {
      showMessage("Failed to update primary image.");
    }
  };

  const onSubmit = async (values: EditProductFormValues) => {
    try {
      const result = await saveMutation.mutateAsync({
        files: values.newImages,
        data: {
          title: values.title,
          description: values.description,
          price: Number(values.price),
          categoryId: Number(values.categoryId),
          stock: Number(values.stock),
          gender: (values.gender || null) as ProductGender | null,
          ageGroup: (values.ageGroup || null) as ProductAgeGroup | null,
          brand: values.brand || null,
          sizes: values.sizes,
          material: values.material || null,
          condition: (values.condition || null) as ProductCondition | null,
          imageUrl: existingImages.find((img) => img.isPrimary)?.url || "",
        },
      });

      const requiresApproval =
        result?.requiresApproval === true ||
        Boolean(result?.revision?.id) ||
        Boolean(result?.revisionId);

      showMessage(
        requiresApproval
          ? "Your changes have been submitted for admin approval."
          : "Product updated successfully.",
        () => router.push("/dashboard/seller/products"),
      );
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Failed to update product. Please try again.",
      );
    }
  };

  const statusConfig = {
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
  }[productStatus];

  const totalImages = existingImages.length + watchedNewImages.length;

  return (
    <>
      <Form {...form}>
        <form ref={formRef} onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_0.85fr]">
            {/* Left Column */}
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <ImagePlus className="text-emerald-700" size={20} />
                    <h2 className="font-bold text-slate-900">Product images</h2>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {totalImages}/6
                  </span>
                </div>

                <div className="p-5">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {existingImages.map((image) => (
                      <div
                        key={image.id}
                        className="group relative overflow-hidden rounded-xl border border-slate-200"
                      >
                        <div className="relative aspect-square">
                          <Image
                            src={getImageUrl(image.url)}
                            alt={product.title || "Product image"}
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
                            onClick={() => handleDeleteExistingImage(image.id)}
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

                    {imagePreviews.map((preview, index) => (
                      <div
                        key={preview}
                        className="group relative overflow-hidden rounded-xl border border-emerald-200"
                      >
                        <div className="relative aspect-square">
                          <Image
                            src={preview}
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
                            onClick={() => removeNewImage(index)}
                            disabled={saving}
                            aria-label="Remove selected image"
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-red-600 shadow"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    ))}

                    {totalImages < 6 && (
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
                          onChange={handleNewImageChange}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  <FormField
                    control={form.control}
                    name="newImages"
                    render={() => (
                      <FormItem className="mt-3">
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <p className="mt-2 text-xs text-slate-500">
                    JPG, PNG or WebP · Max 5MB per image.
                  </p>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <Package size={20} className="text-blue-700" />
                  <h2 className="font-bold text-slate-900">
                    Product information
                  </h2>
                </div>

                <div className="space-y-5">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-slate-700">
                          Product title
                        </FormLabel>
                        <FormControl>
                          <Input disabled={saving} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-slate-700">
                          Description
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            rows={4}
                            className="resize-y"
                            disabled={saving}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </section>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <Wallet size={20} className="text-amber-700" />
                  <h2 className="font-bold text-slate-900">
                    Pricing & inventory
                  </h2>
                </div>

                <div className="space-y-5">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-slate-700">
                          Price
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                              GH₵
                            </span>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              className="pl-14"
                              disabled={saving}
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="stock"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-slate-700">
                          Stock quantity
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Boxes
                              size={17}
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <Input
                              type="number"
                              min="0"
                              step="1"
                              className="pl-11"
                              disabled={saving}
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <Tag size={20} className="text-purple-700" />
                  <h2 className="font-bold text-slate-900">Product category</h2>
                </div>

                <div className="space-y-5">
                  <FormField
                    control={form.control}
                    name="mainCategoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-slate-700">
                          Main category
                        </FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={(value) => {
                            field.onChange(value);
                            form.setValue("categoryId", "");
                          }}
                          disabled={loadingCategories || saving}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select main category" />
                            </SelectTrigger>
                          </FormControl>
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
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-slate-700">
                          Subcategory
                        </FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={
                            !watchedMainCategoryId ||
                            !availableSubcategories.length ||
                            loadingCategories ||
                            saving
                          }
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select subcategory" />
                            </SelectTrigger>
                          </FormControl>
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
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <SlidersHorizontal size={20} className="text-indigo-700" />
                  <h2 className="font-bold text-slate-900">
                    Product attributes
                  </h2>
                </div>

                <div className="space-y-5">
                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-slate-700">
                          Gender
                        </FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={saving}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select gender" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="MEN">Men</SelectItem>
                            <SelectItem value="WOMEN">Women</SelectItem>
                            <SelectItem value="UNISEX">Unisex</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="ageGroup"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-slate-700">
                          Age group
                        </FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={saving}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select age group" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="ADULT">Adult</SelectItem>
                            <SelectItem value="KIDS">Kids</SelectItem>
                            <SelectItem value="BABY">Baby</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="brand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-slate-700">
                          Brand
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Nike, Adidas"
                            disabled={saving}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="material"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-slate-700">
                          Material
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Leather, Cotton"
                            disabled={saving}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="condition"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-slate-700">
                          Condition
                        </FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={saving}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select condition" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="NEW">New</SelectItem>
                            <SelectItem value="LIKE_NEW">Like new</SelectItem>
                            <SelectItem value="GOOD">Good</SelectItem>
                            <SelectItem value="FAIR">Fair</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div>
                    <FormLabel
                      htmlFor="sizeInput"
                      className="mb-2 block font-semibold text-slate-700"
                    >
                      Available sizes
                    </FormLabel>

                    <div className="flex gap-2">
                      <Input
                        id="sizeInput"
                        value={sizeInput}
                        onChange={(event) => setSizeInput(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            addSize();
                          }
                        }}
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

                    {watchedSizes.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {watchedSizes.map((size) => (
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

              <section
                className={`rounded-2xl border p-5 ${statusConfig.container}`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${statusConfig.iconContainer}`}
                  >
                    {statusConfig.icon}
                  </div>
                  <div>
                    <h2 className={`font-bold ${statusConfig.titleColor}`}>
                      {statusConfig.title}
                    </h2>
                    <p
                      className={`mt-1 text-sm ${statusConfig.descriptionColor}`}
                    >
                      {statusConfig.description}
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
                onPrimaryAction={() => formRef.current?.requestSubmit()}
                onCancel={() => router.back()}
                loading={saving}
              />
            </div>
          </div>
        </form>
      </Form>

      {modal && (
        <Modal
          message={modal.message}
          singleButton={modal.singleButton}
          open={true}
          onConfirm={modal.onConfirm}
          onCancel={modal.onCancel}
        />
      )}
    </>
  );
}
