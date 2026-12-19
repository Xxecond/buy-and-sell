
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Boxes,
  ImagePlus,
  Palette,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Tag,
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

import { useCreateProduct } from "@/features/product/hooks/useCreateProduct";
import { useCategories } from "@/features/category/hooks/useCategories";
import { useCategoryHierarchy } from "@/features/category/hooks/useCategoryHierarchy";

import type { CategoryNode } from "@/features/category/types";
import type {
  CreateProductData,
  ProductAgeGroup,
  ProductCondition,
  ProductGender,
} from "@/features/product/types";

import {
  createProductSchema,
  type CreateProductFormValues,
} from "../schemas/schema";

import { centerProductImage } from "@/lib/centerProductImage";

type GeneratedProductFields = {
  title?: string;
  description?: string;
  category?: string;
  brand?: string | null;
  material?: string | null;
  condition?: ProductCondition | null;
  gender?: ProductGender | null;
  ageGroup?: ProductAgeGroup | null;
  sizes?: string[];
  colors?: string[];
};

function mergeUniqueTags(existing: string[], incoming?: string[]): string[] {
  if (!Array.isArray(incoming) || incoming.length === 0) return existing;

  const seen = new Set(existing.map((item) => item.toLowerCase()));
  const next = [...existing];

  for (const raw of incoming) {
    const trimmed = String(raw || "").trim();
    if (!trimmed) continue;

    const key = trimmed.toLowerCase();

    if (!seen.has(key)) {
      seen.add(key);
      next.push(trimmed);
    }
  }

  return next;
}

// Matches AI category names with actual database category names.
function normalizeCategoryName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

export function CreateProductForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const createMutation = useCreateProduct();

  const { data: categories = [], isLoading: loadingCategories } =
    useCategories();

  const { mainCategories, getSubcategories } = useCategoryHierarchy(
    categories as CategoryNode[],
  );

  const [colorInput, setColorInput] = useState("");
  const [sizeInput, setSizeInput] = useState("");
  const [aiNotes, setAiNotes] = useState("");
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [modalMessage, setModalMessage] = useState("");
  const [createdSuccess, setCreatedSuccess] = useState(false);

  // AI image processing states
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [imageProcessingMessage, setImageProcessingMessage] = useState("");

  // AI copy & attribute generation states
  const [isGeneratingCopy, setIsGeneratingCopy] = useState(false);
  const [aiError, setAiError] = useState("");

  const form = useForm<CreateProductFormValues>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      title: "",
      description: "",
      price: "",
      stock: "",
      mainCategoryId: "",
      categoryId: "",
      gender: "",
      ageGroup: "",
      brand: "",
      material: "",
      condition: "",
      sizes: [],
      colors: [],
      images: [],
    },
  });

  const watchedMainCategoryId = form.watch("mainCategoryId");
  const watchedCategoryId = form.watch("categoryId");
  const watchedImages = form.watch("images");
  const watchedSizes = form.watch("sizes");
  const watchedColors = form.watch("colors");

  const availableSubcategories = useMemo(
    () =>
      watchedMainCategoryId
        ? getSubcategories(watchedMainCategoryId)
        : [],
    [watchedMainCategoryId, getSubcategories],
  );

  const selectedCategoryName = useMemo(() => {
    const targetId = watchedCategoryId || watchedMainCategoryId;

    if (!targetId) return "";

    const match = (categories as CategoryNode[]).find(
      (cat) => String(cat.id) === String(targetId),
    );

    return match?.name ?? "";
  }, [categories, watchedCategoryId, watchedMainCategoryId]);

  useEffect(() => {
    const urls = watchedImages.map((file) => URL.createObjectURL(file));

    setImagePreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [watchedImages]);

  const loading = createMutation.isPending;

  // Find the actual database category using the AI category name.
  const findMainCategory = (aiCategory: string) => {
    const normalizedAI = normalizeCategoryName(aiCategory);

    return mainCategories.find(
      (category) =>
        normalizeCategoryName(category.name) === normalizedAI,
    );
  };

  const handleGenerateCopy = async () => {
    setAiError("");

    const values = form.getValues();
    const seedName = values.title.trim() || aiNotes.trim();

    if (!seedName) {
      setAiError("Enter a product title or brief notes first.");
      return;
    }

    setIsGeneratingCopy(true);

    try {
      const apiBase = (process.env.NEXT_PUBLIC_API_URL || "").replace(
        /\/+$/,
        "",
      );

      if (!apiBase) {
        throw new Error("Backend API URL is not configured.");
      }

      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("token") ||
            localStorage.getItem("accessToken")
          : null;

      const res = await fetch(
        `${apiBase}/api/products/generate-description`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            name: seedName,
            category: selectedCategoryName || undefined,
            price: values.price || undefined,
            brand: values.brand || undefined,
            material: values.material || undefined,
            condition: values.condition || undefined,
            gender: values.gender || undefined,
            ageGroup: values.ageGroup || undefined,
            sizes: values.sizes,
            colors: values.colors,
            features: aiNotes.trim() || undefined,
          }),
        },
      );

      const responseText = await res.text();

      let data: GeneratedProductFields & { message?: string };

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          `Server returned an invalid response (${res.status}).`,
        );
      }

      if (!res.ok) {
        throw new Error(
          data.message || "Failed to generate product details.",
        );
      }

      const opts = {
        shouldValidate: true,
        shouldDirty: true,
      };

      // Update product title and description.
      if (data.title) {
        const shortTitle = data.title.trim().split(/\s+/).slice(0, 4).join(" ");
        form.setValue("title", shortTitle, opts);
      }

      if (data.description) {
        form.setValue("description", data.description, opts);
      }

      // Automatically select the AI-generated main category.
      if (data.category) {
        const matchedCategory = findMainCategory(data.category);

        if (matchedCategory) {
          const newMainCategoryId = String(matchedCategory.id);

          if (newMainCategoryId !== values.mainCategoryId) {
            form.setValue("mainCategoryId", newMainCategoryId, opts);

            // Reset subcategory because it belongs to the previous category.
            form.setValue("categoryId", "", opts);
          }
        } else {
          console.warn(
            "AI category does not match an available main category:",
            data.category,
          );

          setAiError(
            `Product details generated, but category "${data.category}" could not be matched. Please select it manually.`,
          );
        }
      }

      // Populate attributes without overwriting existing user input.
      if (!values.brand?.trim() && data.brand) {
        form.setValue("brand", data.brand, opts);
      }

      if (!values.material?.trim() && data.material) {
        form.setValue("material", data.material, opts);
      }

      if (!values.condition && data.condition) {
        form.setValue("condition", data.condition, opts);
      }

      if (!values.gender && data.gender) {
        form.setValue("gender", data.gender, opts);
      }

      if (!values.ageGroup && data.ageGroup) {
        form.setValue("ageGroup", data.ageGroup, opts);
      }

      // Merge AI-generated sizes with existing sizes.
      const mergedSizes = mergeUniqueTags(values.sizes, data.sizes);

      if (mergedSizes.length !== values.sizes.length) {
        form.setValue("sizes", mergedSizes, opts);
      }

      // Merge AI-generated colors with existing colors.
      const mergedColors = mergeUniqueTags(values.colors, data.colors);

      if (mergedColors.length !== values.colors.length) {
        form.setValue("colors", mergedColors, opts);
      }
    } catch (error) {
      console.error("Product AI generation failed:", error);

      setAiError(
        error instanceof Error
          ? error.message
          : "Unable to generate details right now.",
      );
    } finally {
      setIsGeneratingCopy(false);
    }
  };

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const input = event.target;
    const files = Array.from(input.files ?? []);

    input.value = "";

    if (!files.length) return;

    const currentImages = form.getValues("images");
    const remainingSlots = 6 - currentImages.length;

    if (remainingSlots <= 0) return;

    const selectedFiles = files.slice(0, remainingSlots);

    setIsProcessingImages(true);
    setImageProcessingMessage("AI is analyzing and centering your images...");

    const processedFiles: File[] = [];
    let detectedCount = 0;

    try {
      for (const file of selectedFiles) {
        try {
          const result = await centerProductImage(file);

          processedFiles.push(result.file);

          if (result.detected) detectedCount++;
        } catch (error) {
          console.error("Image processing failed:", error);
          processedFiles.push(file);
        }
      }

      const latestImages = form.getValues("images");

      form.setValue("images", [...latestImages, ...processedFiles], {
        shouldValidate: true,
        shouldDirty: true,
      });

      setImageProcessingMessage(
        `${detectedCount} of ${processedFiles.length} images successfully centered. Images without detected objects were kept unchanged.`,
      );
    } catch (error) {
      console.error("Image upload processing failed:", error);

      setImageProcessingMessage(
        "Unable to process the selected images. Please try again.",
      );
    } finally {
      setIsProcessingImages(false);
    }
  };

  const removeImage = (index: number) => {
    const nextImages = watchedImages.filter((_, i) => i !== index);

    form.setValue("images", nextImages, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const addTag = (
    value: string,
    fieldName: "sizes" | "colors",
    current: string[],
    clearInput: (val: string) => void,
  ) => {
    const trimmed = value.trim();

    if (!trimmed) return;

    const exists = current.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase(),
    );

    if (!exists) {
      form.setValue(fieldName, [...current, trimmed]);
    }

    clearInput("");
  };

  const removeTag = (
    itemToRemove: string,
    fieldName: "sizes" | "colors",
    current: string[],
  ) => {
    form.setValue(
      fieldName,
      current.filter((item) => item !== itemToRemove),
    );
  };

  const onSubmit = async (values: CreateProductFormValues) => {
    setCreatedSuccess(false);

    const payload = {
      title: values.title,
      description: values.description,
      price: Number(values.price),
      categoryId: Number(values.categoryId),
      stock: Number(values.stock),
      colors: values.colors,
      sizes: values.sizes,
      gender: (values.gender || null) as ProductGender | null,
      ageGroup: (values.ageGroup || null) as ProductAgeGroup | null,
      brand: values.brand || null,
      material: values.material || null,
      condition: (values.condition || null) as ProductCondition | null,
    };

    try {
      await createMutation.mutateAsync({
        product: payload as Omit<CreateProductData, "imageUrl" | "images">,
        images: values.images,
      });

      form.reset();
      setAiNotes("");
      setAiError("");
      setImageProcessingMessage("");
      setCreatedSuccess(true);
      setModalMessage("Product created successfully.");
    } catch (error) {
      setModalMessage(
        error instanceof Error
          ? error.message
          : "Unable to create product. Please try again.",
      );
    }
  };

  return (
    <>
      {modalMessage && (
        <Modal
          message={modalMessage}
          singleButton={true}
          open={true}
          onConfirm={() => {
            setModalMessage("");

            if (createdSuccess) {
              router.push("/dashboard/seller/products");
            }
          }}
        />
      )}

      <Form {...form}>
        <form ref={formRef} onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_0.85fr]">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Product Information */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-slate-900">
                    Product Information
                  </h2>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleGenerateCopy}
                    disabled={loading || isProcessingImages || isGeneratingCopy}
                    className="gap-1.5"
                  >
                    <Sparkles size={15} />
                    {isGeneratingCopy ? "Generating..." : "Generate with AI"}
                  </Button>
                </div>

                <div className="space-y-5">
                  <div>
                    <FormLabel
                      htmlFor="aiNotesInput"
                      className="mb-2 block font-semibold text-slate-700"
                    >
                      Quick notes for AI{" "}
                      <span className="text-xs font-normal text-slate-400">
                        Optional
                      </span>
                    </FormLabel>

                    <Input
                      id="aiNotesInput"
                      value={aiNotes}
                      onChange={(e) => setAiNotes(e.target.value)}
                      placeholder="e.g. heavyweight cotton, relaxed fit, worn once"
                      disabled={loading || isGeneratingCopy}
                    />

                    {aiError && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {aiError}
                      </p>
                    )}
                  </div>

                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-slate-700">
                          Product title *
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Product name"
                            disabled={loading || isGeneratingCopy}
                            {...field}
                          />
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
                          Description *
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            rows={4}
                            placeholder="Product description"
                            disabled={loading || isGeneratingCopy}
                            className="resize-y"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </section>

              {/* Product Images */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">
                    Product Images *
                  </h2>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {watchedImages.length}/6
                  </span>
                </div>

                <FormField
                  control={form.control}
                  name="images"
                  render={() => (
                    <FormItem>
                      <label
                        className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition hover:border-emerald-400 hover:bg-emerald-50/40 ${
                          watchedImages.length >= 6 ||
                          loading ||
                          isProcessingImages
                            ? "cursor-not-allowed opacity-60"
                            : "cursor-pointer"
                        }`}
                      >
                        <ImagePlus
                          size={28}
                          className="mb-3 text-emerald-700"
                        />
                        <span className="text-sm font-semibold text-slate-700">
                          {isProcessingImages
                            ? "Processing images..."
                            : "Upload images"}
                        </span>
                        <span className="mt-1 text-xs text-slate-500">
                          JPG, PNG or WebP · 5MB maximum
                        </span>
                        <Input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          multiple
                          disabled={
                            watchedImages.length >= 6 ||
                            loading ||
                            isProcessingImages
                          }
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {imageProcessingMessage && (
                  <p
                    className={`mt-3 text-xs ${
                      isProcessingImages
                        ? "font-medium text-emerald-700"
                        : "text-slate-500"
                    }`}
                  >
                    {imageProcessingMessage}
                  </p>
                )}

                {imagePreviews.length > 0 && (
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {imagePreviews.map((preview, index) => (
                      <div
                        key={preview}
                        className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <Image
                          src={preview}
                          alt={`Product image ${index + 1}`}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 45vw, 180px"
                          className="object-contain p-2"
                        />
                        {index === 0 && (
                          <span className="absolute bottom-2 left-2 rounded-md bg-emerald-700 px-2 py-1 text-[10px] font-semibold text-white">
                            Primary
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          disabled={loading || isProcessingImages}
                          aria-label={`Remove image ${index + 1}`}
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm hover:text-red-600 disabled:opacity-50"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Pricing & Inventory */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <h2 className="mb-5 text-base font-bold text-slate-900">
                  Pricing & Inventory
                </h2>

                <div className="space-y-5">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2 font-semibold text-slate-700">
                          <Wallet size={16} />
                          Price (GH₵) *
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                            disabled={loading}
                            {...field}
                          />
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
                        <FormLabel className="flex items-center gap-2 font-semibold text-slate-700">
                          <Boxes size={16} />
                          Stock quantity *
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            step="1"
                            placeholder="0"
                            disabled={loading}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </section>

              {/* Product Category */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <h2 className="mb-5 flex items-center gap-2 text-base font-bold text-slate-900">
                  <Tag size={18} />
                  Product Category
                </h2>

                <div className="space-y-5">
                  <FormField
                    control={form.control}
                    name="mainCategoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-slate-700">
                          Main category *
                        </FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={(value) => {
                            field.onChange(value);
                            form.setValue("categoryId", "");
                          }}
                          disabled={loadingCategories || loading}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue
                                placeholder={
                                  loadingCategories
                                    ? "Loading..."
                                    : "Select category"
                                }
                              />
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

                  {watchedMainCategoryId && (
                    <FormField
                      control={form.control}
                      name="categoryId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-semibold text-slate-700">
                            Subcategory *
                          </FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                            disabled={
                              loadingCategories ||
                              loading ||
                              availableSubcategories.length === 0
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
                  )}
                </div>
              </section>

              {/* Product Attributes */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <h2 className="mb-5 flex items-center gap-2 text-base font-bold text-slate-900">
                  <SlidersHorizontal size={18} />
                  Product Attributes
                  <span className="text-xs font-normal text-slate-400">
                    Optional
                  </span>
                </h2>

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
                          disabled={loading || isGeneratingCopy}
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
                          disabled={loading || isGeneratingCopy}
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
                            placeholder="Brand"
                            disabled={loading || isGeneratingCopy}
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
                            placeholder="Material"
                            disabled={loading || isGeneratingCopy}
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
                          disabled={loading || isGeneratingCopy}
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

                  {/* Sizes */}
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
                            addTag(sizeInput, "sizes", watchedSizes, setSizeInput);
                          }
                        }}
                        placeholder="e.g. S, M, L"
                        disabled={loading || isGeneratingCopy}
                      />

                      <Button
                        type="button"
                        variant="special"
                        disabled={!sizeInput.trim() || loading || isGeneratingCopy}
                        onClick={() =>
                          addTag(sizeInput, "sizes", watchedSizes, setSizeInput)
                        }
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
                              onClick={() =>
                                removeTag(size, "sizes", watchedSizes)
                              }
                              disabled={loading || isGeneratingCopy}
                              aria-label={`Remove size ${size}`}
                              className="flex h-6 w-6 items-center justify-center rounded-full hover:text-red-600"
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

              {/* Colors */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <h2 className="mb-5 flex items-center gap-2 text-base font-bold text-slate-900">
                  <Palette size={18} />
                  Available Colors
                  <span className="text-xs font-normal text-slate-400">
                    Optional
                  </span>
                </h2>

                <div className="flex gap-2">
                  <Input
                    id="colorInput"
                    value={colorInput}
                    onChange={(event) => setColorInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addTag(
                          colorInput,
                          "colors",
                          watchedColors,
                          setColorInput,
                        );
                      }
                    }}
                    placeholder="e.g. Black, White"
                    disabled={loading || isGeneratingCopy}
                  />

                  <Button
                    type="button"
                    variant="special"
                    disabled={!colorInput.trim() || loading || isGeneratingCopy}
                    onClick={() =>
                      addTag(colorInput, "colors", watchedColors, setColorInput)
                    }
                    className="h-11 w-11 shrink-0 p-0"
                  >
                    <Plus size={18} />
                  </Button>
                </div>

                {watchedColors.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {watchedColors.map((color) => (
                      <span
                        key={color}
                        className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 py-1.5 pl-3 pr-1.5 text-xs font-semibold text-emerald-800"
                      >
                        {color}
                        <button
                          type="button"
                          onClick={() =>
                            removeTag(color, "colors", watchedColors)
                          }
                          disabled={loading || isGeneratingCopy}
                          aria-label={`Remove ${color}`}
                          className="flex h-6 w-6 items-center justify-center rounded-full hover:text-red-600"
                        >
                          <X size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>

          {/* Publish Product */}
          <div className="mt-6">
            <SaveChangesCard
              title="Publish Product"
              description="Your product will be submitted for admin approval."
              primaryLabel="Publish Product"
              loadingLabel="Publishing..."
              onPrimaryAction={() => formRef.current?.requestSubmit()}
              onCancel={() => router.back()}
              loading={loading || isProcessingImages || isGeneratingCopy}
              disabled={
                loadingCategories ||
                loading ||
                isProcessingImages ||
                isGeneratingCopy
              }
            />
          </div>
        </form>
      </Form>
    </>
  );
}
