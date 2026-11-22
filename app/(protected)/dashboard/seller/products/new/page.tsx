"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import type {
  ProductGender,
  ProductAgeGroup,
  ProductCondition,
  CreateProductData,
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
import Modal from "@/components/ui/Modal";
import SellerHeroCard from "@/components/cards/sellerHeroCard";
import SaveChangesCard from "@/components/cards/SaveCard";

import { useCreateProduct } from "@/features/product/hooks/useCreateProduct";
import { useCategories } from "@/features/category/hooks/useCategories";
import { useCategoryHierarchy } from "@/features/category/hooks/useCategoryHierarchy";

import type { CategoryNode } from "@/features/category/types";

export default function CreateProductPage() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const createMutation = useCreateProduct();

  const { data: categories = [], isLoading: loadingCategories } =
    useCategories();

  const { mainCategories, getSubcategories } = useCategoryHierarchy(
    categories as CategoryNode[],
  );

  const [selectedMainCategoryId, setSelectedMainCategoryId] = useState("");
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState("");

  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const [colors, setColors] = useState<string[]>([]);
  const [colorInput, setColorInput] = useState("");

  const [sizes, setSizes] = useState<string[]>([]);
  const [sizeInput, setSizeInput] = useState("");

  const [modalMessage, setModalMessage] = useState("");

  const loading = createMutation.isPending;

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
    "block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  useEffect(() => {
    const urls = selectedImages.map((file) => URL.createObjectURL(file));

    setImagePreviews(urls);

    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [selectedImages]);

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

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const files = Array.from(input.files ?? []);

    input.value = "";

    if (!files.length) return;

    if (selectedImages.length + files.length > 6) {
      setModalMessage("You can upload a maximum of 6 images.");
      return;
    }

    if (
      files.some(
        (file) =>
          !["image/jpeg", "image/png", "image/webp"].includes(file.type),
      )
    ) {
      setModalMessage("Only JPG, PNG and WebP images are allowed.");
      return;
    }

    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      setModalMessage("Each image must be 5MB or smaller.");
      return;
    }

    setSelectedImages((current) => [...current, ...files]);
  };

  const addItem = (
    value: string,
    current: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    clear: React.Dispatch<React.SetStateAction<string>>,
  ) => {
    const trimmed = value.trim();

    if (!trimmed) return;

    if (!current.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      setter((items) => [...items, trimmed]);
    }

    clear("");
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
    add: () => void,
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();
      add();
    }
  };

  const validateForm = () => {
    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.price ||
      !form.stock
    ) {
      return "Please complete all required fields.";
    }

    if (!selectedSubcategoryId) {
      return "Please select a subcategory.";
    }

    if (!Number.isFinite(Number(form.price)) || Number(form.price) < 0) {
      return "Enter a valid product price.";
    }

    if (!Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) {
      return "Enter a valid stock quantity.";
    }

    if (selectedImages.length === 0) {
      return "Upload at least one product image.";
    }

    return null;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setModalMessage(validationError);
      return;
    }

    const product = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      categoryId: Number(form.categoryId),
      stock: Number(form.stock),
      colors,
      gender: (form.gender || null) as ProductGender | null,
      ageGroup: (form.ageGroup || null) as ProductAgeGroup | null,
      brand: form.brand.trim() || null,
      sizes,
      material: form.material.trim() || null,
      condition: (form.condition || null) as ProductCondition | null,
    };

    try {
      await createMutation.mutateAsync({
        product: product as Omit<CreateProductData, "imageUrl" | "images">,
        images: selectedImages,
      });

      setForm({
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

      setSelectedImages([]);
      setColors([]);
      setSizes([]);
      setSelectedMainCategoryId("");
      setSelectedSubcategoryId("");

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
    <main className="min-h-screen bg-slate-50 pb-12">
      {modalMessage && (
        <Modal
          message={modalMessage}
          singleButton
          onConfirm={() => {
            setModalMessage("");
            router.push("/dashboard/seller/products/new");
          }}
        />
      )}

      <div className="mx-auto max-w-7xl ">
        <SellerHeroCard
          eyebrow="Seller Center"
          title="Add Product"
          description="Create a new product listing."
          icon={PackagePlus}
        />

        <form ref={formRef} onSubmit={handleSubmit}>
          <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_0.85fr]">
            <div className="space-y-6">
              {/* Product information */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <h2 className="mb-5 text-base font-bold text-slate-900">
                  Product Information
                </h2>

                <div className="space-y-5">
                  <div>
                    <label htmlFor="title" className={labelClass}>
                      Product title *
                    </label>

                    <input
                      id="title"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="Product name"
                      required
                      disabled={loading}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="description" className={labelClass}>
                      Description *
                    </label>

                    <textarea
                      id="description"
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows={5}
                      placeholder="Product description"
                      required
                      disabled={loading}
                      className={`${inputClass} resize-y`}
                    />
                  </div>
                </div>
              </section>

              {/* Product images */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">
                    Product Images
                  </h2>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {selectedImages.length}/6
                  </span>
                </div>

                <label
                  className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition hover:border-emerald-400 hover:bg-emerald-50/40 ${
                    selectedImages.length >= 6 || loading
                      ? "cursor-not-allowed opacity-60"
                      : "cursor-pointer"
                  }`}
                >
                  <ImagePlus size={28} className="mb-3 text-emerald-700" />

                  <span className="text-sm font-semibold text-slate-700">
                    Upload images
                  </span>

                  <span className="mt-1 text-xs text-slate-500">
                    JPG, PNG or WebP · 5MB maximum
                  </span>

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
                          onClick={() =>
                            setSelectedImages((current) =>
                              current.filter((_, i) => i !== index),
                            )
                          }
                          disabled={loading}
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

            <div className="space-y-6">
              {/* Pricing and inventory */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <h2 className="mb-5 text-base font-bold text-slate-900">
                  Pricing & Inventory
                </h2>

                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="price"
                      className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                    >
                      <Wallet size={16} />
                      Price (GH₵) *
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
                      disabled={loading}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="stock"
                      className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                    >
                      <Boxes size={16} />
                      Stock quantity *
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
                      disabled={loading}
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              {/* Category */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <h2 className="mb-5 flex items-center gap-2 text-base font-bold text-slate-900">
                  <Tag size={18} />
                  Product Category
                </h2>

                <div className="space-y-5">
                  <div>
                    <label htmlFor="mainCategory" className={labelClass}>
                      Main category *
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
                        {loadingCategories ? "Loading..." : "Select category"}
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
                        Subcategory *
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
                        <option value="">Select subcategory</option>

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
                </div>
              </section>

              {/* Attributes */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <h2 className="mb-5 flex items-center gap-2 text-base font-bold text-slate-900">
                  <SlidersHorizontal size={18} />
                  Product Attributes
                  <span className="text-xs font-normal text-slate-400">
                    Optional
                  </span>
                </h2>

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
                      placeholder="Brand"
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
                      placeholder="Material"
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

                  {/* Sizes */}
                  <div>
                    <label htmlFor="sizeInput" className={labelClass}>
                      Available sizes
                    </label>

                    <div className="flex gap-2">
                      <input
                        id="sizeInput"
                        value={sizeInput}
                        onChange={(event) => setSizeInput(event.target.value)}
                        onKeyDown={(event) =>
                          handleKeyDown(event, () =>
                            addItem(sizeInput, sizes, setSizes, setSizeInput),
                          )
                        }
                        placeholder="e.g. S, M, L"
                        disabled={loading}
                        className={inputClass}
                      />

                      <Button
                        type="button"
                        variant="special"
                        disabled={!sizeInput.trim() || loading}
                        onClick={() =>
                          addItem(sizeInput, sizes, setSizes, setSizeInput)
                        }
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
                              onClick={() =>
                                setSizes((current) =>
                                  current.filter((item) => item !== size),
                                )
                              }
                              disabled={loading}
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
                  <input
                    id="colorInput"
                    value={colorInput}
                    onChange={(event) => setColorInput(event.target.value)}
                    onKeyDown={(event) =>
                      handleKeyDown(event, () =>
                        addItem(colorInput, colors, setColors, setColorInput),
                      )
                    }
                    placeholder="e.g. Black, White"
                    disabled={loading}
                    className={inputClass}
                  />

                  <Button
                    type="button"
                    variant="special"
                    disabled={!colorInput.trim() || loading}
                    onClick={() =>
                      addItem(colorInput, colors, setColors, setColorInput)
                    }
                    className="h-11 w-11 shrink-0 p-0"
                  >
                    <Plus size={18} />
                  </Button>
                </div>

                {colors.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {colors.map((color) => (
                      <span
                        key={color}
                        className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 py-1.5 pl-3 pr-1.5 text-xs font-semibold text-emerald-800"
                      >
                        {color}

                        <button
                          type="button"
                          onClick={() =>
                            setColors((current) =>
                              current.filter((item) => item !== color),
                            )
                          }
                          disabled={loading}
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

          <div className="mt-6">
            <SaveChangesCard
              title="Publish Product"
              description="Your product will be submitted for admin approval."
              primaryLabel="Publish Product"
              loadingLabel="Publishing..."
              onPrimaryAction={() => formRef.current?.requestSubmit()}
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
