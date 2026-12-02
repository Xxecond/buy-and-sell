"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Input } from "@/components/ui/input";

import {
  Edit3,
  FolderPlus,
  ImagePlus,
  Loader2,
  Save,
  Trash2,
  X,
  Layers3,
  Package,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Plus,
} from "lucide-react";

import Modal from "@/components/ui/Modal";
import HeaderCard from "@/components/cards/AdminHeroCard";

import { useCategories } from "@/features/category/hooks/useCategories";
import {
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "@/features/category/hooks/useAdminCategories";

import {
  flattenCategoryTree,
  type CategoryNode,
} from "@/features/category/types";

import { useCategoryHierarchy } from "@/features/category/hooks/useCategoryHierarchy";
import { getImageUrl } from "@/lib/imageUrl";

type CreationMode = "main" | "sub";

import { type ModalType } from "@/components/ui/Modal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AdminCategoriesPage() {
  const { data: categories = [], isLoading } = useCategories();

  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const { mainCategories } = useCategoryHierarchy(categories);

  const allCategories = useMemo(
    () => flattenCategoryTree(categories),
    [categories],
  );

  const formRef = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [creationMode, setCreationMode] = useState<CreationMode>("main");
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");

  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editingParentId, setEditingParentId] = useState("");
  const [editingImage, setEditingImage] = useState<File | null>(null);
  const [editingPreview, setEditingPreview] = useState<string | null>(null);

  const [expandedCategories, setExpandedCategories] = useState<Set<number>>(
    new Set(),
  );

  const [modal, setModal] = useState<ModalType | null>(null);

  const saving = createMutation.isPending || updateMutation.isPending;

  const stats = useMemo(
    () => ({
      total: allCategories.length,
      main: mainCategories.length,
      sub: allCategories.filter((category) => category.parentId).length,
      withImages: allCategories.filter((category) => category.imageUrl).length,
    }),
    [allCategories, mainCategories],
  );

  // Modal

  const closeModal = () => setModal(null);

  const showMessage = (message: string) => {
    setModal({
      message,
      singleButton: true,
      onConfirm: closeModal,
      open: true,
    });
  };

  const showError = (error: unknown, fallback: string) => {
    const message =
      (
        error as {
          response?: {
            data?: {
              message?: string;
            };
          };
        }
      )?.response?.data?.message || fallback;

    showMessage(message);
  };

  // Image handling

  const handleImageChange = (file: File | undefined, isEditing = false) => {
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    const maxSize = 5 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      showMessage("Select a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > maxSize) {
      showMessage("Image must not exceed 5MB.");
      return;
    }

    const imageUrl = URL.createObjectURL(file);

    if (isEditing) {
      setEditingImage(file);
      setEditingPreview(imageUrl);
    } else {
      setImage(file);
      setPreview(imageUrl);
    }
  };

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }

      if (editingPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(editingPreview);
      }
    };
  }, [preview, editingPreview]);

  // Creation

  const resetCreateForm = () => {
    setName("");
    setParentId("");
    setCreationMode("main");
    setImage(null);
    setPreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openCreateForm = (mode: CreationMode, selectedParentId = "") => {
    setCreationMode(mode);
    setParentId(selectedParentId);

    formRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      showMessage("Category name is required.");
      return;
    }

    if (creationMode === "sub" && !parentId) {
      showMessage("Select a parent category.");
      return;
    }

    try {
      await createMutation.mutateAsync({
        name: name.trim(),
        parentId: parentId ? Number(parentId) : null,
        image,
      });

      if (creationMode === "sub") {
        setExpandedCategories((previous) => {
          const updated = new Set(previous);
          updated.add(Number(parentId));
          return updated;
        });
      }

      resetCreateForm();

      showMessage(
        creationMode === "main"
          ? "Category created successfully."
          : "Subcategory created successfully.",
      );
    } catch (error) {
      showError(error, "Failed to create category.");
    }
  };

  // Editing

  const startEditing = (category: CategoryNode) => {
    if (saving || deleteMutation.isPending) return;

    setEditingId(category.id);
    setEditingName(category.name);
    setEditingParentId(category.parentId ? String(category.parentId) : "");
    setEditingImage(null);

    setEditingPreview(
      category.imageUrl ? getImageUrl(category.imageUrl) : null,
    );

    if (category.parentId) {
      setExpandedCategories((previous) => {
        const updated = new Set(previous);
        updated.add(category.parentId!);
        return updated;
      });
    }
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingName("");
    setEditingParentId("");
    setEditingImage(null);
    setEditingPreview(null);
  };

  const handleUpdate = async (category: CategoryNode) => {
    if (!editingName.trim()) {
      showMessage("Category name is required.");
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id: category.id,
        payload: {
          name: editingName.trim(),
          parentId: category.parentId ? Number(editingParentId) : null,
          image: editingImage,
        },
      });

      cancelEditing();
      showMessage("Category updated successfully.");
    } catch (error) {
      showError(error, "Failed to update category.");
    }
  };

  // Deletion

  const handleDelete = (category: CategoryNode) => {
    if (saving || deleteMutation.isPending) return;

    const hasChildren = Boolean(category.children?.length);

    setModal({
      message: hasChildren
        ? `Delete "${category.name}" and its ${category.children?.length} subcategories?`
        : `Delete "${category.name}"?`,

      singleButton: false,
      open: true,

      onConfirm: async () => {
        closeModal();

        try {
          await deleteMutation.mutateAsync(category.id);

          if (editingId === category.id) {
            cancelEditing();
          }

          setExpandedCategories((previous) => {
            const updated = new Set(previous);
            updated.delete(category.id);

            if (category.parentId) {
              updated.add(category.parentId);
            }

            return updated;
          });

          showMessage("Category deleted successfully.");
        } catch (error) {
          showError(error, "Failed to delete category.");
        }
      },
    });
  };

  // Expansion

  const toggleCategory = (id: number) => {
    setExpandedCategories((previous) => {
      const updated = new Set(previous);

      if (updated.has(id)) {
        updated.delete(id);
      } else {
        updated.add(id);
      }

      return updated;
    });
  };

  const allExpanded =
    mainCategories.length > 0 &&
    mainCategories.every((category) => expandedCategories.has(category.id));

  // Category card

  const renderCategoryCard = (category: CategoryNode) => {
    const isEditing = editingId === category.id;
    const isMain = !category.parentId;

    const productCount =
      category._count?.products ?? category._count?.productCount ?? 0;

    const imageSource = isEditing
      ? editingPreview
      : category.imageUrl
        ? getImageUrl(category.imageUrl)
        : null;

    return (
      <article
        key={category.id}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="relative aspect-[16/9] bg-slate-100">
          {imageSource ? (
            <Image
              src={imageSource}
              alt={category.name}
              fill
              unoptimized={imageSource.startsWith("blob:")}
              sizes="(max-width: 640px) 100vw, 25vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <ImagePlus size={28} className="text-slate-300" />
            </div>
          )}

          {isEditing && (
            <label
              htmlFor={`edit-image-${category.id}`}
              className="absolute bottom-2 right-2 flex cursor-pointer items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-md"
            >
              <ImagePlus size={14} />
              Replace Image
              <Input
                id={`edit-image-${category.id}`}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) =>
                  handleImageChange(event.target.files?.[0], true)
                }
              />
            </label>
          )}
        </div>

        <div className="p-4">
          {isEditing ? (
            <>
              <Input
                value={editingName}
                onChange={(event) => setEditingName(event.target.value)}
                placeholder="Category name"
              />

              {!isMain && (
                <Select
                  value={editingParentId}
                  onValueChange={setEditingParentId}
                >
                  <SelectTrigger className="mt-3 w-full rounded-xl border-slate-200 px-4 py-3">
                    <SelectValue placeholder="Select parent category" />
                  </SelectTrigger>

                  <SelectContent>
                    {mainCategories
                      .filter((item) => item.id !== category.id)
                      .map((item) => (
                        <SelectItem key={item.id} value={String(item.id)}>
                          {item.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              )}

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => void handleUpdate(category)}
                  disabled={saving || !editingName.trim()}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white disabled:opacity-50"
                >
                  {updateMutation.isPending ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Save size={15} />
                  )}
                  Save
                </button>

                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 text-slate-500"
                >
                  <X size={16} />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                    {isMain ? "Main Category" : "Subcategory"}
                  </p>

                  <h3 className="mt-1 break-words text-base font-bold text-slate-900">
                    {category.name}
                  </h3>

                  {category.parentId && (
                    <p className="mt-1 text-xs text-slate-500">
                      Parent:{" "}
                      {
                        mainCategories.find(
                          (item) => item.id === category.parentId,
                        )?.name
                      }
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => startEditing(category)}
                  aria-label={`Edit ${category.name}`}
                  className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <Edit3 size={16} />
                </button>
              </div>

              <div className="mt-4 flex items-center border-t border-slate-100 pt-3">
                <span className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                  <Package size={13} />
                  {productCount} products
                </span>
              </div>

              {isMain && (
                <button
                  type="button"
                  onClick={() => openCreateForm("sub", String(category.id))}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-bold text-emerald-700"
                >
                  <Plus size={15} />
                  Add Subcategory
                </button>
              )}

              <button
                type="button"
                onClick={() => handleDelete(category)}
                disabled={deleteMutation.isPending || saving}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-red-100 px-3 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                {deleteMutation.isPending ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Trash2 size={15} />
                )}
                Delete
              </button>
            </>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-full space-y-7">
      <HeaderCard
        icon={Layers3}
        title="Categories"
        description="Manage your product categories."
      />

      {modal && (
        <Modal
          message={modal.message}
          singleButton={modal.singleButton}
          onCancel={closeModal}
          onConfirm={modal.onConfirm}
          open={true}
        />
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      ) : (
        <>
          {/* Statistics */}

          <section className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <Layers3 size={20} className="text-emerald-700" />

              <p className="mt-4 text-xl font-bold text-slate-900">
                {stats.total}
              </p>

              <p className="text-sm font-semibold text-slate-700">Categories</p>

              <p className="mt-1 text-xs text-slate-400">
                {stats.main} main · {stats.sub} subcategories
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <ImagePlus size={20} className="text-blue-600" />

              <p className="mt-4 text-xl font-bold text-slate-900">
                {stats.withImages}
              </p>

              <p className="text-sm font-semibold text-slate-700">
                With Images
              </p>
            </div>
          </section>

          {/* Create Category */}

          <section ref={formRef}>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-900">Add Category</h2>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="p-5">
                <div className="mb-5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCreationMode("main");
                      setParentId("");
                    }}
                    className={`rounded-xl border px-3 py-3 md:text-sm font-bold ${
                      creationMode === "main"
                        ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    Main Category
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCreationMode("sub");
                      setParentId("");
                    }}
                    disabled={!mainCategories.length}
                    className={`rounded-xl border px-3 py-3 md:text-sm font-bold disabled:opacity-50 ${
                      creationMode === "sub"
                        ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    Subcategory
                  </button>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1fr_200px]">
                  <div>
                    <Input
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder={
                        creationMode === "main"
                          ? "Main category name"
                          : "Subcategory name"
                      }
                    />

                    {creationMode === "sub" && (
                      <Select value={parentId} onValueChange={setParentId}>
                        <SelectTrigger className="mt-4 ">
                          <SelectValue placeholder="Select parent category" />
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
                    )}

                    <div className="mt-5">
                      <label
                        htmlFor="category-image"
                        className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 hover:border-emerald-400"
                      >
                        <ImagePlus size={22} className="text-emerald-700" />

                        <div>
                          <p className="text-sm font-semibold text-slate-700">
                            {image ? image.name : "Choose an image"}
                          </p>

                          <p className="text-xs text-slate-400">
                            JPG, PNG or WebP · Max 5MB
                          </p>
                        </div>

                        <Input
                          ref={fileInputRef}
                          id="category-image"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(event) =>
                            handleImageChange(event.target.files?.[0])
                          }
                        />
                      </label>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => void handleCreate()}
                        disabled={
                          saving ||
                          !name.trim() ||
                          (creationMode === "sub" && !parentId)
                        }
                        className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {createMutation.isPending ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <FolderPlus size={16} />
                        )}

                        {createMutation.isPending
                          ? "Creating..."
                          : "Create Category"}
                      </button>

                      <button
                        type="button"
                        onClick={resetCreateForm}
                        disabled={saving}
                        className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {/* Preview */}

                  <div>
                    <p className="mb-2 text-sm font-semibold text-slate-700">
                      Preview
                    </p>

                    <div className="relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                      {preview ? (
                        <Image
                          src={preview}
                          alt="Category preview"
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <ImagePlus size={30} className="text-slate-300" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Categories */}

          <section>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <h2
                className="
                text-lg font-bold text-slate-900"
              >
                All Categories
              </h2>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedCategories(
                      new Set(mainCategories.map((item) => item.id)),
                    )
                  }
                  disabled={allExpanded}
                  className="flex items-center gap-1 rounded-xl border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 disabled:opacity-50"
                >
                  <ChevronDown size={14} />
                  Expand
                </button>

                <button
                  type="button"
                  onClick={() => setExpandedCategories(new Set())}
                  disabled={!expandedCategories.size}
                  className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 disabled:opacity-50"
                >
                  <ChevronUp size={14} />
                  Collapse
                </button>

                <button
                  type="button"
                  onClick={() => openCreateForm("main")}
                  className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white"
                >
                  <Plus size={14} />
                  Add Main
                </button>
              </div>
            </div>

            {mainCategories.length === 0 ? (
              <div className="rounded-2xl border border-slate-100 bg-white py-12 text-center">
                <FolderPlus size={30} className="mx-auto text-slate-300" />

                <h3 className="mt-3 font-bold text-slate-900">
                  No categories yet
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Create your first category.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {mainCategories.map((category) => {
                  const isExpanded = expandedCategories.has(category.id);
                  const children = category.children ?? [];

                  return (
                    <div
                      key={category.id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() => toggleCategory(category.id)}
                        aria-expanded={isExpanded}
                        className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-50 sm:p-5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                            <Layers3 size={19} className="text-emerald-700" />
                          </div>

                          <div className="min-w-0">
                            <h3 className="truncate font-bold text-slate-900">
                              {category.name}
                            </h3>

                            <p className="text-xs text-slate-400">
                              {children.length} subcategories
                            </p>
                          </div>
                        </div>

                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-full ${
                            isExpanded
                              ? "rotate-90 bg-emerald-100 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <ChevronRight size={19} />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-slate-100 bg-slate-50/70 p-4 sm:p-5">
                          {children.length > 0 ? (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                              {children.map(renderCategoryCard)}
                            </div>
                          ) : (
                            <p className="py-6 text-center text-sm text-slate-500">
                              No subcategories.
                            </p>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              openCreateForm("sub", String(category.id))
                            }
                            className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700"
                          >
                            <Plus size={14} />
                            Add Subcategory
                          </button>
                        </div>
                      )}

                      <div className="border-t border-slate-100 p-4 sm:p-5">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                          {renderCategoryCard(category)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
