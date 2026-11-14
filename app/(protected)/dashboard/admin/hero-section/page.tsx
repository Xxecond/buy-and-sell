"use client";

import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useState,
} from "react";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  LayoutDashboard,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import HeaderCard from "@/components/cards/AdminHeroCard";

type ContentSpacing = "compact" | "normal" | "relaxed" | "spacious";

type HeroSlide = {
  id: number;
  backgroundImageUrl: string | null;
  foregroundImageUrl: string | null;
  heading: string | null;
  description: string | null;
  buttonText: string | null;
  buttonLink: string | null;
  textPosition: string;
  verticalPosition: string;
  textAlignment: string;
  textColor: string;
  headingSize: string;
  contentSpacing: string;
};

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

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const inputClass =
"block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"

const sectionCardClass =
  "rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

const headingSizeClasses = {
  small: "text-xl sm:text-2xl",
  medium: "text-2xl sm:text-3xl",
  large: "text-3xl sm:text-4xl",
  "extra-large": "text-4xl sm:text-5xl",
};

const contentSpacingClasses: Record<ContentSpacing, string> = {
  compact: "space-y-2",
  normal: "space-y-3 sm:space-y-5",
  relaxed: "space-y-5 sm:space-y-7",
  spacious: "space-y-7 sm:space-y-10",
};

function getApiBase() {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  return API_URL.replace(/\/+$/, "");
}

// Use the same-origin Vercel API rewrite for authenticated requests.
function getHeroEndpoint(path = "") {
  return `/api/hero-slides${path}`;
}

// Image URLs still point directly to the backend.
function resolveImageUrl(url: string | null) {
  if (!url) return "";

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  const base = getApiBase().replace(/\/api$/, "");

  return `${base}${url.startsWith("/") ? "" : "/"}${url}`;
}

async function readResponse(response: Response) {
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message ||
        result?.error ||
        `Request failed with status ${response.status}`,
    );
  }

  return result;
}

export default function HeroSectionAdminPage() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
  const [foregroundFile, setForegroundFile] = useState<File | null>(null);

  const [backgroundPreview, setBackgroundPreview] = useState("");
  const [foregroundPreview, setForegroundPreview] = useState("");

  const [settings, setSettings] = useState<HeroSettings>(DEFAULT_SETTINGS);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchSlides = useCallback(async () => {
    setError("");

    try {
      const response = await fetch(getHeroEndpoint("/admin"), {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = await readResponse(response);

      setSlides(Array.isArray(result?.data) ? result.data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load hero slides.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchSlides();
  }, [fetchSlides]);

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

  function updateSetting<K extends keyof HeroSettings>(
    key: K,
    value: HeroSettings[K],
  ) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function clearFileInputs() {
    const backgroundInput = document.getElementById(
      "backgroundImage",
    ) as HTMLInputElement | null;

    const foregroundInput = document.getElementById(
      "foregroundImage",
    ) as HTMLInputElement | null;

    if (backgroundInput) backgroundInput.value = "";
    if (foregroundInput) foregroundInput.value = "";
  }

  function resetForm() {
    setEditingId(null);
    setBackgroundFile(null);
    setForegroundFile(null);
    setBackgroundPreview("");
    setForegroundPreview("");
    setSettings(DEFAULT_SETTINGS);
    setError("");
    setMessage("");

    clearFileInputs();
  }

  function startEditing(slide: HeroSlide) {
    setEditingId(slide.id);

    setBackgroundFile(null);
    setForegroundFile(null);

    setBackgroundPreview(
      slide.backgroundImageUrl ? resolveImageUrl(slide.backgroundImageUrl) : "",
    );

    setForegroundPreview(
      slide.foregroundImageUrl ? resolveImageUrl(slide.foregroundImageUrl) : "",
    );

    setSettings({
      heading: slide.heading ?? "",
      description: slide.description ?? "",
      buttonText: slide.buttonText ?? "",
      buttonLink: slide.buttonLink ?? "",
      textPosition: (slide.textPosition ||
        "left") as HeroSettings["textPosition"],
      verticalPosition: (slide.verticalPosition ||
        "center") as HeroSettings["verticalPosition"],
      textAlignment: (slide.textAlignment ||
        "left") as HeroSettings["textAlignment"],
      textColor: slide.textColor || "#ffffff",
      headingSize: (slide.headingSize ||
        "large") as HeroSettings["headingSize"],
      contentSpacing: (slide.contentSpacing || "normal") as ContentSpacing,
    });

    clearFileInputs();
    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
    type: "background" | "foreground",
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Images must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setError("");
    setMessage("");

    const previewUrl = URL.createObjectURL(file);

    if (type === "background") {
      if (backgroundPreview.startsWith("blob:")) {
        URL.revokeObjectURL(backgroundPreview);
      }

      setBackgroundFile(file);
      setBackgroundPreview(previewUrl);
    } else {
      if (foregroundPreview.startsWith("blob:")) {
        URL.revokeObjectURL(foregroundPreview);
      }

      setForegroundFile(file);
      setForegroundPreview(previewUrl);
    }
  }

  function clearImage(type: "background" | "foreground") {
    if (type === "background") {
      if (backgroundPreview.startsWith("blob:")) {
        URL.revokeObjectURL(backgroundPreview);
      }

      setBackgroundFile(null);
      setBackgroundPreview("");

      const input = document.getElementById(
        "backgroundImage",
      ) as HTMLInputElement | null;

      if (input) input.value = "";
    } else {
      if (foregroundPreview.startsWith("blob:")) {
        URL.revokeObjectURL(foregroundPreview);
      }

      setForegroundFile(null);
      setForegroundPreview("");

      const input = document.getElementById(
        "foregroundImage",
      ) as HTMLInputElement | null;

      if (input) input.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");

    // New slides must have at least one image.
    // Existing slides can be updated without uploading images.
    if (!editingId && !backgroundFile && !foregroundFile) {
      setError("Please select at least one image to upload.");
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();

      if (backgroundFile) {
        formData.append("backgroundImage", backgroundFile);
      }

      if (foregroundFile) {
        formData.append("foregroundImage", foregroundFile);
      }

      Object.entries(settings).forEach(([key, value]) => {
        formData.append(key, value);
      });

      const endpoint = editingId
        ? getHeroEndpoint(`/admin/${editingId}`)
        : getHeroEndpoint("/admin");

      const response = await fetch(endpoint, {
        method: editingId ? "PATCH" : "POST",
        credentials: "include",
        body: formData,
      });

      const result = await readResponse(response);

      setMessage(
        result?.message ||
          (editingId
            ? "Hero slide updated successfully."
            : "Hero slide created successfully."),
      );

      resetForm();
      await fetchSlides();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save hero slide.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteSlide(slide: HeroSlide) {
    setError("");
    setMessage("");
    setBusyId(slide.id);

    try {
      const response = await fetch(getHeroEndpoint(`/admin/${slide.id}`), {
        method: "DELETE",
        credentials: "include",
      });

      await readResponse(response);

      if (editingId === slide.id) {
        resetForm();
      }

      setMessage("Hero slide deleted successfully.");
      await fetchSlides();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete hero slide.",
      );
    } finally {
      setBusyId(null);
    }
  }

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

  return (
    <div className="min-h-full space-y-7">
      <HeaderCard
        icon={LayoutDashboard}
        title="Homepage Hero Images"
        description="Manage your homepage banners, images, text, and promotional buttons."
        rightContent={
          <div className="hidden shrink-0 sm:block">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Homepage
              </p>

              <p className="mt-2 text-sm font-semibold text-white">
                Hero Management
              </p>
            </div>
          </div>
        }
      />

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <p className="flex-1">{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
            className="rounded-lg p-1 transition hover:bg-red-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {message && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />

          <p className="flex-1">{message}</p>

          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 transition hover:bg-emerald-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Hero Form */}
      <section className={sectionCardClass}>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
              {editingId !== null ? (
                <Pencil size={19} className="text-emerald-700" />
              ) : (
                <Plus size={20} className="text-emerald-700" />
              )}
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                {editingId !== null ? "Edit Hero Slide" : "New Hero Slide"}
              </p>

              <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                {editingId !== null ? "Update Hero Slide" : "Create Hero Slide"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {editingId !== null
                  ? `Editing slide #${editingId}`
                  : "Configure your images and promotional content."}
              </p>
            </div>
          </div>

          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <X size={15} />
              Cancel Editing
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Images */}
          <div>
            <div className="mb-4">
              <h3 className="text-sm font-bold text-slate-900">Hero Images</h3>

              <p className="mt-1 text-xs text-slate-500">
                Upload a background, foreground, or both. Images are optional
                when updating an existing slide.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              {/* Background Image */}
              <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                    <ImageIcon size={18} className="text-emerald-700" />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Background Image
                    </h3>

                    <p className="mt-0.5 text-xs text-slate-500">
                      The main banner background.
                    </p>
                  </div>
                </div>

                <input
                  id="backgroundImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => handleFileChange(event, "background")}
                  className="sr-only"
                />

                <label
                  htmlFor="backgroundImage"
                  className="group flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-6 text-center transition hover:border-emerald-400 hover:bg-emerald-50/40"
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 transition group-hover:bg-emerald-100">
                    <Upload size={22} className="text-emerald-700" />
                  </div>

                  <span className="text-sm font-bold text-slate-800">
                    {backgroundFile ? "Change image" : "Choose an image"}
                  </span>

                  <span className="mt-1 text-xs text-slate-500">
                    Click to browse your files
                  </span>

                  <span className="mt-2 text-[11px] font-medium text-slate-400">
                    JPG, PNG or WebP · Maximum 5MB
                  </span>
                </label>

                {backgroundFile && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2">
                    <CheckCircle2
                      size={15}
                      className="shrink-0 text-emerald-600"
                    />

                    <p className="min-w-0 flex-1 truncate text-xs font-semibold text-emerald-700">
                      {backgroundFile.name}
                    </p>
                  </div>
                )}

                {backgroundPreview && (
                  <div className="mt-4">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-white">
                      <Image
                        src={backgroundPreview}
                        alt="Background image preview"
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => clearImage("background")}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 transition hover:text-red-700"
                    >
                      <X size={13} />
                      Clear selection
                    </button>
                  </div>
                )}
              </div>

              {/* Foreground Image */}
              <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50">
                    <ImageIcon size={18} className="text-purple-600" />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Foreground Image
                    </h3>

                    <p className="mt-0.5 text-xs text-slate-500">
                      An optional image layered over the background.
                    </p>
                  </div>
                </div>

                <input
                  id="foregroundImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => handleFileChange(event, "foreground")}
                  className="sr-only"
                />

                <label
                  htmlFor="foregroundImage"
                  className="group flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-6 text-center transition hover:border-purple-400 hover:bg-purple-50/40"
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 transition group-hover:bg-purple-100">
                    <Upload size={22} className="text-purple-600" />
                  </div>

                  <span className="text-sm font-bold text-slate-800">
                    {foregroundFile ? "Change image" : "Choose an image"}
                  </span>

                  <span className="mt-1 text-xs text-slate-500">
                    Click to browse your files
                  </span>

                  <span className="mt-2 text-[11px] font-medium text-slate-400">
                    JPG, PNG or WebP · Maximum 5MB
                  </span>
                </label>

                {foregroundFile && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2">
                    <CheckCircle2
                      size={15}
                      className="shrink-0 text-emerald-600"
                    />

                    <p className="min-w-0 flex-1 truncate text-xs font-semibold text-emerald-700">
                      {foregroundFile.name}
                    </p>
                  </div>
                )}

                {foregroundPreview && (
                  <div className="mt-4">
                    <div className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-white">
                      <Image
                        src={foregroundPreview}
                        alt="Foreground image preview"
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-contain"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => clearImage("foreground")}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 transition hover:text-red-700"
                    >
                      <X size={13} />
                      Clear selection
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Text Content */}
          <div className="border-t border-slate-100 pt-6">
            <div className="mb-5">
              <h3 className="text-base font-bold text-slate-900">
                Hero Content
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Add the text and call-to-action displayed over your banner.
              </p>
            </div>

            <div className="grid gap-5">
              <div>
                <label htmlFor="heading" className={labelClass}>
                  Heading
                </label>

                <input
                  id="heading"
                  type="text"
                  maxLength={150}
                  value={settings.heading}
                  onChange={(event) =>
                    updateSetting("heading", event.target.value)
                  }
                  placeholder="Discover Your Style"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="description" className={labelClass}>
                  Description
                </label>

                <textarea
                  id="description"
                  rows={3}
                  maxLength={500}
                  value={settings.description}
                  onChange={(event) =>
                    updateSetting("description", event.target.value)
                  }
                  placeholder="Explore our latest collection of fashion and lifestyle essentials."
                  className={inputClass}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="buttonText" className={labelClass}>
                    Button Text
                  </label>

                  <input
                    id="buttonText"
                    type="text"
                    maxLength={50}
                    value={settings.buttonText}
                    onChange={(event) =>
                      updateSetting("buttonText", event.target.value)
                    }
                    placeholder="Shop Now"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="buttonLink" className={labelClass}>
                    Button Link
                  </label>

                  <input
                    id="buttonLink"
                    type="text"
                    maxLength={2048}
                    value={settings.buttonLink}
                    onChange={(event) =>
                      updateSetting("buttonLink", event.target.value)
                    }
                    placeholder="/shop or https://example.com"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Text Positioning */}
          <div className="border-t border-slate-100 pt-6">
            <div className="mb-5">
              <h3 className="text-base font-bold text-slate-900">
                Text Positioning & Styling
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Control the placement, appearance, and spacing of your hero
                content.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="textPosition" className={labelClass}>
                  Horizontal Position
                </label>

                <select
                  id="textPosition"
                  value={settings.textPosition}
                  onChange={(event) =>
                    updateSetting(
                      "textPosition",
                      event.target.value as HeroSettings["textPosition"],
                    )
                  }
                  className={inputClass}
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>

              <div>
                <label htmlFor="verticalPosition" className={labelClass}>
                  Vertical Position
                </label>

                <select
                  id="verticalPosition"
                  value={settings.verticalPosition}
                  onChange={(event) =>
                    updateSetting(
                      "verticalPosition",
                      event.target.value as HeroSettings["verticalPosition"],
                    )
                  }
                  className={inputClass}
                >
                  <option value="top">Top</option>
                  <option value="center">Center</option>
                  <option value="bottom">Bottom</option>
                </select>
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
                  className={inputClass}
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

                <select
                  id="headingSize"
                  value={settings.headingSize}
                  onChange={(event) =>
                    updateSetting(
                      "headingSize",
                      event.target.value as HeroSettings["headingSize"],
                    )
                  }
                  className={inputClass}
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                  <option value="extra-large">Extra Large</option>
                </select>
              </div>

              <div>
                <label htmlFor="contentSpacing" className={labelClass}>
                  Content Spacing
                </label>

                <select
                  id="contentSpacing"
                  value={settings.contentSpacing}
                  onChange={(event) =>
                    updateSetting(
                      "contentSpacing",
                      event.target.value as ContentSpacing,
                    )
                  }
                  className={inputClass}
                >
                  <option value="compact">Compact</option>
                  <option value="normal">Normal</option>
                  <option value="relaxed">Relaxed</option>
                  <option value="spacious">Spacious</option>
                </select>

                <p className="mt-2 text-xs text-slate-400">
                  Adjust the gaps between your heading, description, and button.
                </p>
              </div>

              <div>
                <label htmlFor="textColor" className={labelClass}>
                  Text Colour
                </label>

                <div className="flex h-11 items-center gap-3 rounded-xl border border-slate-200 px-3">
                  <input
                    id="textColor"
                    type="color"
                    value={settings.textColor}
                    onChange={(event) =>
                      updateSetting("textColor", event.target.value)
                    }
                    className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                  />

                  <span className="text-sm font-medium text-slate-600">
                    {settings.textColor.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Live Preview */}
          <div className="border-t border-slate-100 pt-6">
            <div className="mb-5">
              <h3 className="text-base font-bold text-slate-900">
                Live Preview
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Preview how your banner content, positioning, and spacing will
                appear.
              </p>
            </div>

            <div className="relative isolate flex aspect-[16/7] min-h-[220px] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-slate-700 to-slate-950 sm:min-h-[300px]">
              {backgroundPreview && (
                <Image
                  src={backgroundPreview}
                  alt="Hero background preview"
                  fill
                  unoptimized
                  sizes="100vw"
                  className="absolute inset-0 -z-20 object-cover"
                />
              )}

              {hasPreviewImage && (
                <div className="absolute inset-0 -z-10 bg-black/20" />
              )}

              {foregroundPreview && (
                <div className="pointer-events-none absolute inset-y-0 right-0 z-0 flex w-1/2 items-center justify-center">
                  <div className="relative h-full w-full">
                    <Image
                      src={foregroundPreview}
                      alt="Hero foreground preview"
                      fill
                      unoptimized
                      sizes="50vw"
                      className="object-contain"
                    />
                  </div>
                </div>
              )}

              <div
                className={`relative z-10 flex w-full p-5 sm:p-10 ${previewHorizontalPosition} ${previewVerticalPosition}`}
              >
                <div
                  className={`max-w-[65%] sm:max-w-[55%] ${
                    contentSpacingClasses[settings.contentSpacing]
                  } ${previewAlignment}`}
                  style={{ color: settings.textColor }}
                >
                  {settings.heading && (
                    <h2
                      className={`font-extrabold leading-tight ${headingSizeClasses[settings.headingSize]}`}
                    >
                      {settings.heading}
                    </h2>
                  )}

                  {settings.description && (
                    <p className="text-xs leading-relaxed sm:text-base">
                      {settings.description}
                    </p>
                  )}

                  {settings.buttonText && (
                    <span className="inline-flex rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md sm:text-sm">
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

            <p className="mt-2 text-xs text-slate-400">
              Preview is an approximation. Final appearance may vary slightly
              across screen sizes.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}

              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Save Slide Changes"
                  : "Create Hero Slide"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60"
            >
              <X size={16} />
              Reset Form
            </button>
          </div>
        </form>
      </section>

      {/* Existing Slides */}
      <section>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Homepage Content
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
              Existing Hero Slides
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Preview, edit, or delete your homepage banners.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchSlides()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh Slides
          </button>
        </div>

        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-5 py-4 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
            <ImageIcon size={19} className="text-emerald-700" />
          </div>

          <div>
            <p className="text-sm font-bold text-slate-900">
              {slides.length} {slides.length === 1 ? "slide" : "slides"}
            </p>

            <p className="mt-0.5 text-xs text-slate-500">
              Manage your homepage banners and their content.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 xl:grid-cols-2">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl border border-slate-100 bg-white"
              >
                <div className="h-52 bg-slate-100" />

                <div className="space-y-3 p-5">
                  <div className="h-4 w-1/3 rounded bg-slate-100" />
                  <div className="h-4 w-2/3 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : slides.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white px-5 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-50">
              <ImageIcon size={25} className="text-slate-300" />
            </div>

            <h3 className="mt-4 font-bold text-slate-900">
              No hero slides found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Create your first homepage banner using the form above.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 xl:grid-cols-2">
            {slides.map((slide) => (
              <article
                key={slide.id}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:border-slate-200 hover:shadow-md"
              >
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 sm:p-4">
                  <div>
                    <p className="mb-2 text-xs font-bold text-slate-600">
                      Background
                    </p>

                    <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                      {slide.backgroundImageUrl ? (
                        <Image
                          src={resolveImageUrl(slide.backgroundImageUrl)}
                          alt="Hero background"
                          fill
                          unoptimized
                          sizes="(max-width: 1280px) 50vw, 25vw"
                          className="object-cover"
                        />
                      ) : (
                        <ImageIcon size={28} className="text-slate-300" />
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-bold text-slate-600">
                      Foreground
                    </p>

                    <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                      {slide.foregroundImageUrl ? (
                        <Image
                          src={resolveImageUrl(slide.foregroundImageUrl)}
                          alt="Hero foreground"
                          fill
                          unoptimized
                          sizes="(max-width: 1280px) 50vw, 25vw"
                          className="object-contain"
                        />
                      ) : (
                        <ImageIcon size={28} className="text-slate-300" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 p-5">
                  <div>
                    <p className="text-xs text-slate-500">
                      Slide ID: {slide.id}
                    </p>

                    <h3 className="mt-1 font-bold text-slate-900">
                      {slide.heading || "Untitled hero slide"}
                    </h3>

                    {slide.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                        {slide.description}
                      </p>
                    )}

                    <p className="mt-2 text-xs text-slate-500">
                      {slide.backgroundImageUrl
                        ? "Background uploaded"
                        : "No background image"}
                      {" · "}
                      {slide.foregroundImageUrl
                        ? "Foreground uploaded"
                        : "No foreground image"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Content spacing:{" "}
                      <span className="font-semibold capitalize">
                        {slide.contentSpacing || "normal"}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => startEditing(slide)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
                    >
                      <Pencil size={14} />
                      Edit Slide
                    </button>

                    <button
                      type="button"
                      disabled={busyId === slide.id}
                      onClick={() => void deleteSlide(slide)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-100 bg-white px-3 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {busyId === slide.id ? (
                        <RefreshCw size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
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

      {/* Information */}
      <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
          <ShieldCheck size={19} className="text-emerald-700" />
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Hero Slide Management
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Manage images, promotional text, buttons, positioning, and content
            spacing independently. When editing a slide, you can update its
            content without uploading new images. Clearing an image preview does
            not delete an image already saved on the server.
          </p>
        </div>
      </div>
    </div>
  );
}
