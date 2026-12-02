"use client";

import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import Image from "next/image";

import {
  Image as ImageIcon,
  LayoutDashboard,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import HeaderCard from "@/components/cards/AdminHeroCard";
import Modal, { type ModalType } from "@/components/ui/Modal";

import {
  type ContentSpacing,
  type HeroSlide,
  type HeroSlidePayload,
} from "@/features/hero/services/hero";

import {
  useHeroSlides,
  useCreateHeroSlide,
  useUpdateHeroSlide,
  useDeleteHeroSlide,
} from "@/features/hero/hooks/useHeroSlides";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

// --------------------------------------------------
// Types
// --------------------------------------------------

type HeroSettings = {
  heading: string;
  description: string;
  buttonText: string;
  buttonLink: string;
  textPosition: "left" | "center" | "right";
  verticalPosition: "top" | "center" | "bottom";
  textAlignment: "left" | "center" | "right";
  textColor: string;
  headingSize: "small" | "medium" | "large" | "extra-large";
  contentSpacing: ContentSpacing;
};

type ImageFieldProps = {
  title: string;
  type: "background" | "foreground";
  preview: string;
  file: File | null;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onChange: (
    event: ChangeEvent<HTMLInputElement>,
    type: "background" | "foreground",
  ) => void;
  onClear: (type: "background" | "foreground") => void;
};

// --------------------------------------------------
// Constants
// --------------------------------------------------

const DEFAULT_SETTINGS: HeroSettings = {
  heading: "",
  description: "",
  buttonText: "",
  buttonLink: "",
  textPosition: "left",
  verticalPosition: "center",
  textAlignment: "left",
  textColor: "#ffffff",
  headingSize: "large",
  contentSpacing: "normal",
};

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(
  /\/api\/?$/,
  "",
);

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

const sectionClass =
  "rounded-xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5";

const headingSizeClasses = {
  small: "text-xl sm:text-2xl",
  medium: "text-2xl sm:text-3xl",
  large: "text-3xl sm:text-4xl",
  "extra-large": "text-4xl sm:text-5xl",
};

const contentSpacingClasses: Record<ContentSpacing, string> = {
  compact: "space-y-2",
  normal: "space-y-3",
  relaxed: "space-y-4",
  spacious: "space-y-6",
};

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function resolveImageUrl(url: string | null) {
  if (!url) return "";

  if (/^https?:\/\//i.test(url)) return url;

  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

function getErrorMessage(error: unknown) {
  const err = error as {
    response?: {
      data?: {
        message?: string;
        error?: string;
      };
    };
    message?: string;
  };

  return (
    err.response?.data?.message ||
    err.response?.data?.error ||
    err.message ||
    "Something went wrong."
  );
}

// --------------------------------------------------
// Reusable image field
// --------------------------------------------------

function ImageField({
  title,
  type,
  preview,
  file,
  inputRef,
  onChange,
  onClear,
}: ImageFieldProps) {
  const id = `${type}Image`;

  return (
    <div className="rounded-xl border border-slate-100 p-3">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>

        {file && (
          <span className="max-w-[150px] truncate text-xs text-emerald-700">
            {file.name}
          </span>
        )}
      </div>

      <Input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => onChange(event, type)}
        className="sr-only"
      />

      <label
        htmlFor={id}
        className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-center transition hover:border-emerald-400 hover:bg-emerald-50/40"
      >
        <Upload size={20} className="mb-2 text-emerald-700" />

        <span className="text-sm font-semibold text-slate-700">
          {file ? "Change image" : "Choose image"}
        </span>

        <span className="mt-1 text-xs text-slate-400">
          JPG, PNG or WebP · Max 5MB
        </span>
      </label>

      {preview && (
        <div className="mt-3">
          <div
            className={`relative overflow-hidden rounded-lg border border-slate-100 bg-slate-50 ${
              type === "background" ? "aspect-[4/3]" : "aspect-square"
            }`}
          >
            <Image
              src={preview}
              alt={`${title} preview`}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 50vw"
              className={
                type === "background" ? "object-cover" : "object-contain"
              }
            />
          </div>

          <button
            type="button"
            onClick={() => onClear(type)}
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
          >
            <X size={13} />
            Clear preview
          </button>
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// Component
// --------------------------------------------------

export default function HeroSectionAdminPage() {
  // Networking

  const {
    data: slides = [],
    isLoading,
    isFetching,
    error: queryError,
    refetch,
  } = useHeroSlides();

  const createMutation = useCreateHeroSlide();
  const updateMutation = useUpdateHeroSlide();
  const deleteMutation = useDeleteHeroSlide();

  // Form state

  const [editingId, setEditingId] = useState<number | null>(null);
  const [settings, setSettings] = useState<HeroSettings>(DEFAULT_SETTINGS);

  const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
  const [foregroundFile, setForegroundFile] = useState<File | null>(null);

  const [backgroundPreview, setBackgroundPreview] = useState("");
  const [foregroundPreview, setForegroundPreview] = useState("");

  // UI state

  const [modal, setModal] = useState<ModalType | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const saving = createMutation.isPending || updateMutation.isPending;

  const backgroundInputRef = useRef<HTMLInputElement>(null);
  const foregroundInputRef = useRef<HTMLInputElement>(null);

  // --------------------------------------------------
  // Modal helper
  // --------------------------------------------------

  function showMessage(message: string) {
    setModal({
      message,
      singleButton: true,
      onConfirm: () => setModal(null),
      open: true,
    });
  }

  // --------------------------------------------------
  // Preview cleanup
  // --------------------------------------------------

  useEffect(() => {
    return () => {
      if (backgroundPreview.startsWith("blob:")) {
        URL.revokeObjectURL(backgroundPreview);
      }

      if (foregroundPreview.startsWith("blob:")) {
        URL.revokeObjectURL(foregroundPreview);
      }
    };
  }, [backgroundPreview, foregroundPreview]);

  // --------------------------------------------------
  // Settings
  // --------------------------------------------------

  function updateSetting<K extends keyof HeroSettings>(
    key: K,
    value: HeroSettings[K],
  ) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  // --------------------------------------------------
  // Form reset
  // --------------------------------------------------

  function clearForm() {
    setEditingId(null);
    setSettings(DEFAULT_SETTINGS);

    setBackgroundFile(null);
    setForegroundFile(null);

    setBackgroundPreview("");
    setForegroundPreview("");

    if (backgroundInputRef.current) {
      backgroundInputRef.current.value = "";
    }

    if (foregroundInputRef.current) {
      foregroundInputRef.current.value = "";
    }
  }

  function resetForm() {
    if (saving) return;

    if (editingId === null) {
      clearForm();
      return;
    }

    setModal({
      message: "Cancel editing and discard your changes?",
      singleButton: false,
      open: true,
      onCancel: () => setModal(null),
      onConfirm: () => {
        clearForm();
        setModal(null);
      },
    });
  }

  // --------------------------------------------------
  // Edit slide
  // --------------------------------------------------

  function startEditing(slide: HeroSlide) {
    if (saving || busyId !== null) return;

    setEditingId(slide.id);

    setBackgroundFile(null);
    setForegroundFile(null);

    setBackgroundPreview(resolveImageUrl(slide.backgroundImageUrl));
    setForegroundPreview(resolveImageUrl(slide.foregroundImageUrl));

    setSettings({
      heading: slide.heading ?? "",
      description: slide.description ?? "",
      buttonText: slide.buttonText ?? "",
      buttonLink: slide.buttonLink ?? "",
      textPosition: slide.textPosition || "left",
      verticalPosition: slide.verticalPosition || "center",
      textAlignment: slide.textAlignment || "left",
      textColor: slide.textColor || "#ffffff",
      headingSize: slide.headingSize || "large",
      contentSpacing: slide.contentSpacing || "normal",
    });

    if (backgroundInputRef.current) {
      backgroundInputRef.current.value = "";
    }

    if (foregroundInputRef.current) {
      foregroundInputRef.current.value = "";
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // --------------------------------------------------
  // Image handling
  // --------------------------------------------------

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
    type: "background" | "foreground",
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      showMessage("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showMessage("Images must be 5MB or smaller.");
      event.target.value = "";
      return;
    }

    const preview = URL.createObjectURL(file);

    if (type === "background") {
      setBackgroundFile(file);
      setBackgroundPreview(preview);
    } else {
      setForegroundFile(file);
      setForegroundPreview(preview);
    }
  }

  function clearImage(type: "background" | "foreground") {
    if (type === "background") {
      setBackgroundFile(null);
      setBackgroundPreview("");

      if (backgroundInputRef.current) {
        backgroundInputRef.current.value = "";
      }

      return;
    }

    setForegroundFile(null);
    setForegroundPreview("");

    if (foregroundInputRef.current) {
      foregroundInputRef.current.value = "";
    }
  }

  // --------------------------------------------------
  // Payload
  // --------------------------------------------------

  function getPayload(): HeroSlidePayload {
    return {
      ...(backgroundFile && {
        backgroundImage: backgroundFile,
      }),
      ...(foregroundFile && {
        foregroundImage: foregroundFile,
      }),
      ...settings,
    };
  }

  // --------------------------------------------------
  // Create / Update
  // --------------------------------------------------

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    if (editingId === null && !backgroundFile && !foregroundFile) {
      showMessage("Please select at least one image.");
      return;
    }

    const id = editingId;
    const isEditing = id !== null;

    try {
      const payload = getPayload();

      if (isEditing) {
        await updateMutation.mutateAsync({
          id,
          payload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }

      clearForm();

      showMessage(
        isEditing
          ? "Hero slide updated successfully."
          : "Hero slide created successfully.",
      );
    } catch (error) {
      showMessage(getErrorMessage(error));
    }
  }

  // --------------------------------------------------
  // Delete slide
  // --------------------------------------------------

  function deleteSlide(slide: HeroSlide) {
    if (busyId !== null || saving) return;

    setModal({
      message: "Are you sure you want to delete this hero slide?",
      singleButton: false,
      open: true,
      onCancel: () => setModal(null),

      onConfirm: async () => {
        setBusyId(slide.id);

        try {
          await deleteMutation.mutateAsync(slide.id);

          if (editingId === slide.id) {
            clearForm();
          }

          showMessage("Hero slide deleted successfully.");
        } catch (error) {
          showMessage(getErrorMessage(error));
        } finally {
          setBusyId(null);
        }
      },
    });
  }

  // --------------------------------------------------
  // Preview positioning
  // --------------------------------------------------

  const previewAlignment = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  }[settings.textAlignment];

  const previewHorizontalPosition = {
    left: "justify-start",
    center: "justify-center",
    right: "justify-end",
  }[settings.textPosition];

  const previewVerticalPosition = {
    top: "items-start",
    center: "items-center",
    bottom: "items-end",
  }[settings.verticalPosition];

  const hasPreviewImage = Boolean(backgroundPreview || foregroundPreview);

  // --------------------------------------------------
  // JSX
  // --------------------------------------------------

  return (
    <div className="space-y-5">
      <HeaderCard
        icon={LayoutDashboard}
        title="Homepage Hero Slides"
        description="Manage your homepage banners and content."
      />

      {modal && (
        <Modal
          message={modal.message}
          singleButton={modal.singleButton}
          onConfirm={modal.onConfirm}
          onCancel={modal.onCancel}
          open={true}
        />
      )}

      {/* Form */}

      <section className={sectionClass}>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-emerald-50 p-2">
              {editingId !== null ? (
                <Pencil size={18} className="text-emerald-700" />
              ) : (
                <Plus size={19} className="text-emerald-700" />
              )}
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {editingId !== null ? "Edit Hero Slide" : "Create Hero Slide"}
              </h2>

              {editingId !== null && (
                <p className="text-xs text-slate-500">
                  Editing slide #{editingId}
                </p>
              )}
            </div>
          </div>

          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <X size={14} />
              Cancel
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Images */}

          <div>
            <h3 className="mb-3 text-sm font-semibold text-slate-800">
              Images
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <ImageField
                title="Background Image"
                type="background"
                preview={backgroundPreview}
                file={backgroundFile}
                inputRef={backgroundInputRef}
                onChange={handleFileChange}
                onClear={clearImage}
              />

              <ImageField
                title="Foreground Image"
                type="foreground"
                preview={foregroundPreview}
                file={foregroundFile}
                inputRef={foregroundInputRef}
                onChange={handleFileChange}
                onClear={clearImage}
              />
            </div>

            <p className="mt-2 text-xs text-slate-400">
              Upload at least one image when creating a slide. Images are
              optional when editing.
            </p>
          </div>

          {/* Content */}

          <div className="border-t border-slate-100 pt-5">
            <h2 className="mb-4 text-md font-bold text-slate-900">
              Hero Content
            </h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="heading" className={labelClass}>
                  Heading
                </label>

                <Input
                  id="heading"
                  type="text"
                  maxLength={150}
                  value={settings.heading}
                  onChange={(event) =>
                    updateSetting("heading", event.target.value)
                  }
                  placeholder="Discover Your Style"
                />
              </div>

              <div>
                <label htmlFor="description" className={labelClass}>
                  Description
                </label>

                <Textarea
                  id="description"
                  rows={4}
                  maxLength={500}
                  value={settings.description}
                  onChange={(event) =>
                    updateSetting("description", event.target.value)
                  }
                  placeholder="Explore our latest collection."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="buttonText" className={labelClass}>
                    Button Text
                  </label>

                  <Input
                    id="buttonText"
                    type="text"
                    maxLength={50}
                    value={settings.buttonText}
                    onChange={(event) =>
                      updateSetting("buttonText", event.target.value)
                    }
                    placeholder="Shop Now"
                  />
                </div>

                <div>
                  <label htmlFor="buttonLink" className={labelClass}>
                    Button Link
                  </label>

                  <Input
                    id="buttonLink"
                    type="text"
                    maxLength={2048}
                    value={settings.buttonLink}
                    onChange={(event) =>
                      updateSetting("buttonLink", event.target.value)
                    }
                    placeholder="/shop"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Styling */}

          <div className="border-t border-slate-100 pt-5">
            <h3 className="mb-4 text-sm font-semibold text-slate-800">
              Positioning & Styling
            </h3>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="textPosition" className={labelClass}>
                  Horizontal Position
                </label>

                <Select
                  value={settings.textPosition}
                  onValueChange={(value) =>
                    updateSetting(
                      "textPosition",
                      value as HeroSettings["textPosition"],
                    )
                  }
                >
                  <SelectTrigger id="textPosition" className="w-full">
                    <SelectValue placeholder="Select text position" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="left">Left</SelectItem>
                    <SelectItem value="center">Center</SelectItem>
                    <SelectItem value="right">Right</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label htmlFor="verticalPosition" className={labelClass}>
                  Vertical Position
                </label>
                <Select
                  value={settings.verticalPosition}
                  onValueChange={(value) =>
                    updateSetting(
                      "verticalPosition",
                      value as HeroSettings["verticalPosition"],
                    )
                  }
                >
                  <SelectTrigger id="verticalPosition" className="w-full">
                    <SelectValue placeholder="Select vertical position" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="top">Top</SelectItem>
                    <SelectItem value="center">Center</SelectItem>
                    <SelectItem value="bottom">Bottom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label htmlFor="textAlignment" className={labelClass}>
                  Text Alignment
                </label>

                <select
                  id="textAlignment"
                  value={settings.textAlignment}
                  onChange={(event) =>
                    updateSetting(
                      "textAlignment",
                      event.target.value as HeroSettings["textAlignment"],
                    )
                  }
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>

              <div>
                <label htmlFor="headingSize" className={labelClass}>
                  Heading Size
                </label>
                <Select
                  value={settings.headingSize}
                  onValueChange={(value) =>
                    updateSetting(
                      "headingSize",
                      value as HeroSettings["headingSize"],
                    )
                  }
                >
                  <SelectTrigger id="headingSize" className="w-full">
                    <SelectValue placeholder="Select heading size" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                    <SelectItem value="extra-large">Extra Large</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label htmlFor="contentSpacing" className={labelClass}>
                  Content Spacing
                </label>

                <Select
                  value={settings.contentSpacing}
                  onValueChange={(value) =>
                    updateSetting("contentSpacing", value as ContentSpacing)
                  }
                >
                  <SelectTrigger id="contentSpacing" className="w-full">
                    <SelectValue placeholder="Select content spacing" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="compact">Compact</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="relaxed">Relaxed</SelectItem>
                    <SelectItem value="spacious">Spacious</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label htmlFor="textColor" className={labelClass}>
                  Text Colour
                </label>

                <div className="flex h-10 items-center gap-3 rounded-lg border border-slate-200 px-3">
                  <Input
                    id="textColor"
                    type="color"
                    value={settings.textColor}
                    onChange={(event) =>
                      updateSetting("textColor", event.target.value)
                    }
                    className="h-7 w-9 cursor-pointer border-0 bg-transparent"
                  />

                  <span className="text-xs font-medium text-slate-600">
                    {settings.textColor.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Preview */}

          <div className="border-t border-slate-100 pt-5">
            <h3 className="mb-3 text-sm font-semibold text-slate-800">
              Live Preview
            </h3>

            <div className="relative isolate flex aspect-[16/9] min-h-[220px] w-full overflow-hidden rounded-xl bg-gradient-to-br from-slate-700 to-slate-950 sm:min-h-[320px]">
              {/* Background */}

              {backgroundPreview && (
                <Image
                  src={backgroundPreview}
                  alt="Hero background"
                  fill
                  unoptimized
                  sizes="100vw"
                  className="absolute inset-0 -z-20 object-cover"
                />
              )}

              {/* Overlay */}

              {hasPreviewImage && (
                <div className="absolute inset-0 -z-10 bg-black/20" />
              )}

              {/* Foreground */}

              {foregroundPreview && (
                <div className="pointer-events-none absolute inset-y-0 right-0 z-0 flex w-1/2 items-center justify-center">
                  <div className="relative h-full w-full">
                    <Image
                      src={foregroundPreview}
                      alt="Hero foreground"
                      fill
                      unoptimized
                      sizes="50vw"
                      className="object-contain"
                    />
                  </div>
                </div>
              )}

              {/* Content */}

              <div
                className={`absolute inset-0 z-10 flex p-5 sm:p-10 ${previewHorizontalPosition} ${previewVerticalPosition}`}
              >
                <div
                  className={`
          flex w-full max-w-[75%] flex-col
          sm:max-w-[60%]
          ${contentSpacingClasses[settings.contentSpacing]}
          ${previewAlignment}
        `}
                  style={{ color: settings.textColor }}
                >
                  {settings.heading && (
                    <h2
                      className={`font-extrabold leading-[1.1] tracking-tight break-words ${headingSizeClasses[settings.headingSize]}`}
                    >
                      {settings.heading}
                    </h2>
                  )}

                  {settings.description && (
                    <p className="max-w-full text-xs leading-relaxed sm:text-sm sm:leading-6">
                      {settings.description}
                    </p>
                  )}

                  {settings.buttonText && (
                    <span className="inline-flex w-fit items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white sm:px-5 sm:py-3 sm:text-sm">
                      {settings.buttonText}
                    </span>
                  )}

                  {!settings.heading &&
                    !settings.description &&
                    !settings.buttonText && (
                      <p className="text-sm opacity-70">
                        Your hero content will appear here.
                      </p>
                    )}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}

          <div className="flex flex-col gap-2 border-t border-slate-100 pt-5 sm:flex-row">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}

              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Save Changes"
                  : "Create Slide"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <X size={15} />
              {editingId !== null ? "Cancel Editing" : "Reset"}
            </button>
          </div>
        </form>
      </section>

      {/* Existing slides */}

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-md font-bold text-slate-900">
              Existing Slides
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {slides.length} {slides.length === 1 ? "slide" : "slides"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {queryError && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700"
          >
            <span>{getErrorMessage(queryError)}</span>

            <button
              type="button"
              onClick={() => void refetch()}
              className="shrink-0 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-xl border border-slate-100 bg-white"
              >
                <div className="aspect-video bg-slate-100" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-1/3 rounded bg-slate-100" />
                  <div className="h-3 w-2/3 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : slides.length === 0 ? (
          <div className="rounded-xl border border-slate-100 bg-white px-4 py-10 text-center">
            <ImageIcon size={28} className="mx-auto text-slate-300" />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              No hero slides found
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Create your first slide using the form above.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {slides.map((slide) => (
              <article
                key={slide.id}
                className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm"
              >
                {/* Images */}

                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3">
                  <div>
                    <p className="mb-1.5 text-xs font-medium text-slate-500">
                      Background
                    </p>

                    <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-100 bg-white">
                      {slide.backgroundImageUrl ? (
                        <Image
                          src={resolveImageUrl(slide.backgroundImageUrl)}
                          alt="Hero background"
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 50vw, 25vw"
                          className="object-cover"
                        />
                      ) : (
                        <ImageIcon
                          size={24}
                          className="absolute inset-0 m-auto text-slate-300"
                        />
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 text-xs font-medium text-slate-500">
                      Foreground
                    </p>

                    <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-100 bg-white">
                      {slide.foregroundImageUrl ? (
                        <Image
                          src={resolveImageUrl(slide.foregroundImageUrl)}
                          alt="Hero foreground"
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 50vw, 25vw"
                          className="object-contain"
                        />
                      ) : (
                        <ImageIcon
                          size={24}
                          className="absolute inset-0 m-auto text-slate-300"
                        />
                      )}
                    </div>
                  </div>
                </div>

                {/* Details */}

                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-slate-900">
                        {slide.heading || "Untitled hero slide"}
                      </h3>

                      {slide.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                          {slide.description}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-slate-400">
                        Slide #{slide.id} · Order {slide.displayOrder}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold ${
                        slide.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {slide.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => startEditing(slide)}
                      disabled={saving || busyId !== null}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50"
                    >
                      <Pencil size={13} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteSlide(slide)}
                      disabled={
                        busyId === slide.id || busyId !== null || saving
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {busyId === slide.id ? (
                        <RefreshCw size={13} className="animate-spin" />
                      ) : (
                        <Trash2 size={13} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
