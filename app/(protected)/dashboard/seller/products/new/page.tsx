"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type {
  ProductGender,
  ProductAgeGroup,
  ProductCondition,
} from "@/features/product/types";
import {
  PackagePlus,
  X,
  Plus,
  Tag,
  Wallet,
  Boxes,
  ImagePlus,
  Palette,
  SlidersHorizontal,
} from "lucide-react";

import { Button } from "@/components/ui";
import SellerHeroCard from "@/components/cards/sellerHeroCard";
import SaveChangesCard from "@/components/cards/SaveCard";

import {
  createProduct,
  uploadProductImagesForCreation,
} from "@/features/product/services/prod";

import { useCategories } from "@/features/category/hooks/useCategories";
import { useCategoryHierarchy } from "@/features/category/hooks/useCategoryHierarchy";
import type { CategoryNode } from "@/features/category/types";

export default function CreateProductPage() {
  const router = useRouter();

  const { data: categories = [], isLoading: loadingCategories } =
    useCategories();

  const { mainCategories, getSubcategories } = useCategoryHierarchy(
    categories as CategoryNode[],
  );

  const [selectedMainCategoryId, setSelectedMainCategoryId] = useState("");
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState("");

  const [loading, setLoading] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [colorInput, setColorInput] = useState("");
  const [sizes, setSizes] = useState<string[]>([]);
  const [sizeInput, setSizeInput] = useState("");
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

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

  const availableSubcategories = selectedMainCategoryId
    ? getSubcategories(selectedMainCategoryId)
    : [];

  const inputClass =
    "block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.price ||
      !form.stock
    ) {
      setErrorMessage("Please fill in all required fields.");
      return;
    }

    if (!selectedSubcategoryId || !form.categoryId) {
      setErrorMessage("Please select a subcategory for your product.");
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

      const uploadResponse =
        await uploadProductImagesForCreation(selectedImages);

      const uploadedImages = Array.isArray(uploadResponse)
        ? uploadResponse
        : uploadResponse?.images;

      if (!Array.isArray(uploadedImages) || uploadedImages.length === 0) {
        throw new Error(
          "Image upload completed, but no image data was returned.",
        );
      }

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

      const productPayload = {
        title: form.title.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        categoryId: Number(form.categoryId),
        stock: Number(form.stock),
        colors,
        imageUrl: images[0].url,
        images,

        gender: (form.gender || null) as ProductGender | null,
        ageGroup: (form.ageGroup || null) as ProductAgeGroup | null,
        brand: form.brand.trim() || null,
        sizes,
        material: form.material.trim() || null,
        condition: (form.condition || null) as ProductCondition | null,
      };

      await createProduct(productPayload);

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
    <main className="min-h-screen bg-slate-50 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SellerHeroCard
          eyebrow="Seller Center"
          title="Add New Product"
          description="Showcase your product with clear details, accurate pricing, and quality images."
          icon={PackagePlus}
        />

        <form onSubmit={handleSubmit}>
          <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_0.85fr]">
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-6">
                  <h2 className="text-base font-bold text-slate-900">
                    Product Information
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Provide the essential details about your product.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label htmlFor="title" className={labelClass}>
                      Product title <span className="text-red-500">*</span>
                    </label>

                    <input
                      id="title"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g. Premium Leather Backpack"
                      required
                      disabled={loading}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="description" className={labelClass}>
                      Description <span className="text-red-500">*</span>
                    </label>

                    <textarea
                      id="description"
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows={6}
                      placeholder="Describe the product, its features, condition, and other useful details..."
                      required
                      disabled={loading}
                      className={`${inputClass} resize-y`}
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Product Images
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Upload clear images of your product.
                    </p>
                  </div>

                  <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                    {selectedImages.length}/6
                  </span>
                </div>

                <label
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition hover:border-emerald-400 hover:bg-emerald-50/40 ${
                    selectedImages.length >= 6 || loading
                      ? "cursor-not-allowed opacity-60"
                      : ""
                  }`}
                >
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100">
                    <ImagePlus size={25} className="text-emerald-700" />
                  </div>

                  <p className="text-sm font-semibold text-slate-800">
                    Click to upload product images
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    JPG, PNG, or WebP · Maximum 5MB per image
                  </p>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={selectedImages.length >= 6 || loading}
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                {imagePreviews.length > 0 && (
                  <div className="mt-6">
                    <h3 className="mb-3 text-sm font-semibold text-slate-700">
                      Image previews
                    </h3>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {imagePreviews.map((preview, index) => (
                        <div
                          key={`${preview}-${index}`}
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
                              Primary image
                            </span>
                          )}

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
              </section>
            </div>

            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5">
                  <h2 className="text-base font-bold text-slate-900">
                    Pricing & Inventory
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Set your selling price and available stock.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="price"
                      className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                    >
                      <Wallet size={16} className="text-slate-400" />
                      Price (GH₵) <span className="text-red-500">*</span>
                    </label>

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
                      required
                      disabled={loading}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="stock"
                      className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                    >
                      <Boxes size={16} className="text-slate-400" />
                      Stock quantity <span className="text-red-500">*</span>
                    </label>

                    <input
                      id="stock"
                      name="stock"
                      type="number"
                      inputMode="numeric"
                      autoComplete="off"
                      min="0"
                      step="1"
                      value={form.stock}
                      onChange={handleChange}
                      placeholder="e.g. 20"
                      required
                      disabled={loading}
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5">
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <Tag size={18} className="text-slate-500" />
                    Product Category
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Choose where your product belongs.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label htmlFor="mainCategory" className={labelClass}>
                      Main category <span className="text-red-500">*</span>
                    </label>

                    <select
                      id="mainCategory"
                      value={selectedMainCategoryId}
                      onChange={(event) =>
                        handleCategorySelection(event.target.value)
                      }
                      disabled={loadingCategories || loading}
                      required
                      className={inputClass}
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
                  </div>

                  {selectedMainCategoryId && (
                    <div>
                      <label htmlFor="subcategoryId" className={labelClass}>
                        Subcategory <span className="text-red-500">*</span>
                      </label>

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
                          loadingCategories ||
                          loading ||
                          availableSubcategories.length === 0
                        }
                        required
                        className={inputClass}
                      >
                        <option value="">
                          {availableSubcategories.length > 0
                            ? "Select subcategory"
                            : "No subcategories available"}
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
                    </div>
                  )}

                  {!selectedMainCategoryId && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs leading-5 text-amber-700">
                      Select a main category to reveal its available
                      subcategories.
                    </div>
                  )}

                  {selectedMainCategoryId &&
                    availableSubcategories.length === 0 && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs leading-5 text-amber-700">
                        This category currently has no subcategories. Please
                        select another category.
                      </div>
                    )}
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5">
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <SlidersHorizontal size={18} className="text-slate-500" />
                    Product Attributes
                    <span className="text-xs font-medium text-slate-400">
                      (Optional)
                    </span>
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Add extra details to help customers find your product.
                  </p>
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
                      disabled={loading}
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
                      disabled={loading}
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
                      disabled={loading}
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
                      disabled={loading}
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
                      disabled={loading}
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
                        disabled={loading}
                        className={inputClass}
                      />

                      <Button
                        type="button"
                        onClick={addSize}
                        variant="special"
                        disabled={!sizeInput.trim() || loading}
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
                              disabled={loading}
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

              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5">
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <Palette size={18} className="text-slate-500" />
                    Available Colors
                    <span className="text-xs font-medium text-slate-400">
                      (Optional)
                    </span>
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Add the colors customers can choose from.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    id="colorInput"
                    value={colorInput}
                    onChange={(e) => setColorInput(e.target.value)}
                    onKeyDown={handleColorKeyDown}
                    placeholder="e.g. Black, White"
                    disabled={loading}
                    className={inputClass}
                  />

                  <Button
                    type="button"
                    onClick={addColor}
                    variant="special"
                    disabled={!colorInput.trim() || loading}
                    aria-label="Add color"
                    className="h-11 w-11 shrink-0 p-0"
                  >
                    <Plus size={18} />
                  </Button>
                </div>

                {colors.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-2">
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
                  <p className="mt-3 text-xs text-slate-500">
                    No colors added yet.
                  </p>
                )}
              </section>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {errorMessage}
            </div>
          )}

          <div className="mt-6">
            <SaveChangesCard
              title="Ready to publish your product?"
              description="Review your product details before publishing. Your product will be submitted for admin approval."
              primaryLabel="Publish Product"
              loadingLabel="Publishing..."
              onPrimaryAction={() =>
                document.querySelector("form")?.requestSubmit()
              }
              onCancel={() => router.back()}
              loading={loading}
              disabled={loadingCategories || loading}
            />
          </div>
        </form>
      </div>
    </main>
  );
}
