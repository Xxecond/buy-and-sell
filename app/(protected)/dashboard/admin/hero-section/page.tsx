"use client";

import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  Image as ImageIcon,
  LayoutDashboard,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  X,
  Layers,
  Monitor,
  Save,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";

type HeroSlide = {
  id: number;
  label: string | null;
  title: string;
  subtitle: string | null;
  backgroundImageUrl: string | null;
  foregroundImageUrl: string | null;
  backgroundStyle: string;
  primaryButtonText: string;
  primaryButtonLink: string;
  secondaryButtonText: string;
  secondaryButtonLink: string;
  displayOrder: number;
  isActive: boolean;
};

type HeroSlideForm = {
  label: string;
  title: string;
  subtitle: string;
  backgroundStyle: string;
  primaryButtonText: string;
  primaryButtonLink: string;
  secondaryButtonText: string;
  secondaryButtonLink: string;
  displayOrder: number;
  isActive: boolean;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const initialForm: HeroSlideForm = {
  label: "SHOPLY MARKETPLACE",
  title: "",
  subtitle: "",
  backgroundStyle: "emerald",
  primaryButtonText: "Shop Products",
  primaryButtonLink: "/shop/products",
  secondaryButtonText: "Explore Categories",
  secondaryButtonLink: "/categories",
  displayOrder: 0,
  isActive: true,
};

const backgroundOptions = [
  { value: "emerald", label: "Emerald" },
  { value: "slate", label: "Slate" },
  { value: "amber", label: "Amber" },
  { value: "rose", label: "Rose" },
  { value: "blue", label: "Blue" },
  { value: "violet", label: "Violet" },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

const sectionCardClass =
  "rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7";

function getApiBase() {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  return API_URL.replace(/\/+$/, "");
}

function getHeroEndpoint(path = "") {
  const base = getApiBase();
  const apiBase = base.endsWith("/api") ? base : `${base}/api`;

  return `${apiBase}/hero-slides${path}`;
}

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
  const [form, setForm] = useState<HeroSlideForm>(initialForm);

  const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
  const [foregroundFile, setForegroundFile] = useState<File | null>(null);

  const [backgroundPreview, setBackgroundPreview] = useState("");
  const [foregroundPreview, setForegroundPreview] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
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

  function clearImageInputs() {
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
    setForm({
      ...initialForm,
      displayOrder: slides.length,
    });

    setEditingId(null);
    setBackgroundFile(null);
    setForegroundFile(null);
    setBackgroundPreview("");
    setForegroundPreview("");

    clearImageInputs();
    setError("");
    setMessage("");
  }

  function startEditing(slide: HeroSlide) {
    setEditingId(slide.id);

    setForm({
      label: slide.label ?? "",
      title: slide.title,
      subtitle: slide.subtitle ?? "",
      backgroundStyle: slide.backgroundStyle,
      primaryButtonText: slide.primaryButtonText,
      primaryButtonLink: slide.primaryButtonLink,
      secondaryButtonText: slide.secondaryButtonText,
      secondaryButtonLink: slide.secondaryButtonLink,
      displayOrder: slide.displayOrder,
      isActive: slide.isActive,
    });

    setBackgroundFile(null);
    setForegroundFile(null);

    setBackgroundPreview(
      slide.backgroundImageUrl ? resolveImageUrl(slide.backgroundImageUrl) : "",
    );

    setForegroundPreview(
      slide.foregroundImageUrl ? resolveImageUrl(slide.foregroundImageUrl) : "",
    );

    clearImageInputs();
    setMessage("");
    setError("");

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
      setBackgroundFile(file);
      setBackgroundPreview(previewUrl);
    } else {
      setForegroundFile(file);
      setForegroundPreview(previewUrl);
    }
  }

  function handleFieldChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const { name, value } = event.target;

    if (name === "isActive") {
      setForm((previous) => ({
        ...previous,
        isActive: value === "true",
      }));

      return;
    }

    if (name === "displayOrder") {
      setForm((previous) => ({
        ...previous,
        displayOrder: value === "" ? 0 : Number(value),
      }));

      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!form.title.trim()) {
      setError("Please enter a title for the hero slide.");
      return;
    }

    if (!Number.isInteger(form.displayOrder) || form.displayOrder < 0) {
      setError("Display order must be a non-negative whole number.");
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();

      formData.append("label", form.label);
      formData.append("title", form.title);
      formData.append("subtitle", form.subtitle);
      formData.append("backgroundStyle", form.backgroundStyle);
      formData.append("primaryButtonText", form.primaryButtonText);
      formData.append("primaryButtonLink", form.primaryButtonLink);
      formData.append("secondaryButtonText", form.secondaryButtonText);
      formData.append("secondaryButtonLink", form.secondaryButtonLink);
      formData.append("displayOrder", String(form.displayOrder));
      formData.append("isActive", String(form.isActive));

      if (backgroundFile) {
        formData.append("backgroundImage", backgroundFile);
      }

      if (foregroundFile) {
        formData.append("foregroundImage", foregroundFile);
      }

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

  async function toggleStatus(slide: HeroSlide) {
    setError("");
    setMessage("");
    setBusyId(slide.id);

    try {
      const response = await fetch(
        getHeroEndpoint(`/admin/${slide.id}/status`),
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            isActive: !slide.isActive,
          }),
        },
      );

      await readResponse(response);

      setMessage(
        `Slide ${slide.isActive ? "deactivated" : "activated"} successfully.`,
      );

      await fetchSlides();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to change slide status.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function moveSlide(slide: HeroSlide, direction: -1 | 1) {
    const orderedSlides = [...slides].sort(
      (a, b) => a.displayOrder - b.displayOrder || a.id - b.id,
    );

    const currentIndex = orderedSlides.findIndex(
      (item) => item.id === slide.id,
    );

    const targetIndex = currentIndex + direction;

    if (targetIndex < 0 || targetIndex >= orderedSlides.length) {
      return;
    }

    const reordered = [...orderedSlides];

    [reordered[currentIndex], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[currentIndex],
    ];

    setError("");
    setMessage("");
    setBusyId(slide.id);

    try {
      const response = await fetch(getHeroEndpoint("/admin/reorder"), {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          slides: reordered.map((item, index) => ({
            id: item.id,
            displayOrder: index,
          })),
        }),
      });

      await readResponse(response);

      setMessage("Slide order updated.");

      await fetchSlides();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to reorder slides.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function deleteSlide(slide: HeroSlide) {
    const confirmed = window.confirm(
      `Delete "${slide.title}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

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

  return (
    <div className="min-h-full space-y-7">
      {/* Page Header */}
      <section className="mb-7 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-5 py-7 text-white shadow-sm sm:px-7 sm:py-8 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15">
                <LayoutDashboard size={17} className="text-emerald-400" />
              </div>

              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Admin Center
              </span>
            </div>

            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              Homepage Hero Slider
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Manage your homepage banners, update their content, upload images,
              control visibility, and arrange the slide order.
            </p>
          </div>

          <div className="hidden shrink-0 sm:flex">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Homepage
              </p>

              <div className="mt-2 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />

                <span className="text-sm font-semibold text-white">
                  Banner Management
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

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

      {/* Create / Edit Form */}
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
                {editingId !== null ? "Update Content" : "Create Content"}
              </p>

              <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                {editingId !== null ? "Edit Hero Slide" : "Create Hero Slide"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {editingId !== null
                  ? `Editing slide #${editingId}`
                  : "Add a new banner to your homepage."}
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

        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Basic Information */}
          <div>
            <div className="mb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Section 01
              </p>

              <h3 className="mt-1 text-base font-bold text-slate-900">
                Basic Information
              </h3>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="label" className={labelClass}>
                  Small Label
                </label>

                <input
                  id="label"
                  name="label"
                  value={form.label}
                  onChange={handleFieldChange}
                  maxLength={100}
                  placeholder="SHOPLY MARKETPLACE"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="backgroundStyle" className={labelClass}>
                  Background Gradient
                </label>

                <select
                  id="backgroundStyle"
                  name="backgroundStyle"
                  value={form.backgroundStyle}
                  onChange={handleFieldChange}
                  className={inputClass}
                >
                  {backgroundOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label htmlFor="title" className={labelClass}>
                  Main Heading *
                </label>

                <input
                  id="title"
                  name="title"
                  required
                  maxLength={200}
                  value={form.title}
                  onChange={handleFieldChange}
                  placeholder="Find Your Everyday Style"
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="subtitle" className={labelClass}>
                  Description
                </label>

                <textarea
                  id="subtitle"
                  name="subtitle"
                  rows={3}
                  maxLength={1000}
                  value={form.subtitle}
                  onChange={handleFieldChange}
                  placeholder="Discover clothing, shoes and accessories..."
                  className={`${inputClass} resize-y`}
                />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="border-t border-slate-100 pt-7">
            <div className="mb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Section 02
              </p>

              <h3 className="mt-1 text-base font-bold text-slate-900">
                Hero Images
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Upload the images displayed in your homepage banner.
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
                    <h4 className="text-sm font-bold text-slate-900">
                      Background Image
                    </h4>

                    <p className="mt-0.5 text-xs text-slate-500">
                      Image behind the hero content
                    </p>
                  </div>
                </div>

                <input
                  id="backgroundImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => handleFileChange(event, "background")}
                  className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:font-semibold file:text-emerald-800 transition hover:file:bg-emerald-100"
                />

                <p className="mt-2 text-xs leading-5 text-slate-400">
                  JPG, PNG, or WebP. Maximum size: 5 MB.
                </p>

                {backgroundPreview && (
                  <div className="mt-4">
                    <Image
                      src={backgroundPreview}
                      alt="Background preview"
                      width={960}
                      height={220}
                      className="h-44 w-full rounded-xl border border-slate-200 bg-white object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setBackgroundFile(null);
                        setBackgroundPreview("");

                        const input = document.getElementById(
                          "backgroundImage",
                        ) as HTMLInputElement | null;

                        if (input) input.value = "";
                      }}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 transition hover:text-red-700"
                    >
                      <X size={13} />
                      Clear selection
                    </button>

                    {editingId !== null && (
                      <p className="mt-2 text-xs leading-5 text-slate-500">
                        Clearing this preview does not remove the saved image.
                        Upload a replacement to change it.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Foreground Image */}
              <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50">
                    <Layers size={18} className="text-purple-600" />
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Foreground Image
                    </h4>

                    <p className="mt-0.5 text-xs text-slate-500">
                      Image displayed over the banner
                    </p>
                  </div>
                </div>

                <input
                  id="foregroundImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => handleFileChange(event, "foreground")}
                  className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:font-semibold file:text-emerald-800 transition hover:file:bg-emerald-100"
                />

                <p className="mt-2 text-xs leading-5 text-slate-400">
                  Transparent PNG images can work especially well.
                </p>

                {foregroundPreview && (
                  <div className="mt-4">
                    <Image
                      src={foregroundPreview}
                      alt="Foreground preview"
                      width={960}
                      height={220}
                      className="h-44 w-full rounded-xl border border-slate-200 bg-white object-contain"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setForegroundFile(null);
                        setForegroundPreview("");

                        const input = document.getElementById(
                          "foregroundImage",
                        ) as HTMLInputElement | null;

                        if (input) input.value = "";
                      }}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 transition hover:text-red-700"
                    >
                      <X size={13} />
                      Clear selection
                    </button>

                    {editingId !== null && (
                      <p className="mt-2 text-xs leading-5 text-slate-500">
                        Clearing this preview does not remove the saved image.
                        Upload a replacement to change it.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="border-t border-slate-100 pt-7">
            <div className="mb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Section 03
              </p>

              <h3 className="mt-1 text-base font-bold text-slate-900">
                Call-to-Action Buttons
              </h3>
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-100 p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-xs font-black text-emerald-700">
                    1
                  </span>

                  <h4 className="text-sm font-bold text-slate-900">
                    Primary Button
                  </h4>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="primaryButtonText" className={labelClass}>
                      Button Text
                    </label>

                    <input
                      id="primaryButtonText"
                      name="primaryButtonText"
                      value={form.primaryButtonText}
                      onChange={handleFieldChange}
                      maxLength={100}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="primaryButtonLink" className={labelClass}>
                      Button Link
                    </label>

                    <input
                      id="primaryButtonLink"
                      name="primaryButtonLink"
                      value={form.primaryButtonLink}
                      onChange={handleFieldChange}
                      maxLength={500}
                      placeholder="/shop/products"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-100 p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-xs font-black text-slate-700">
                    2
                  </span>

                  <h4 className="text-sm font-bold text-slate-900">
                    Secondary Button
                  </h4>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="secondaryButtonText" className={labelClass}>
                      Button Text
                    </label>

                    <input
                      id="secondaryButtonText"
                      name="secondaryButtonText"
                      value={form.secondaryButtonText}
                      onChange={handleFieldChange}
                      maxLength={100}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="secondaryButtonLink" className={labelClass}>
                      Button Link
                    </label>

                    <input
                      id="secondaryButtonLink"
                      name="secondaryButtonLink"
                      value={form.secondaryButtonLink}
                      onChange={handleFieldChange}
                      maxLength={500}
                      placeholder="/categories"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Display Settings */}
          <div className="border-t border-slate-100 pt-7">
            <div className="mb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Section 04
              </p>

              <h3 className="mt-1 text-base font-bold text-slate-900">
                Display Settings
              </h3>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="displayOrder" className={labelClass}>
                  Display Order
                </label>

                <input
                  id="displayOrder"
                  name="displayOrder"
                  type="number"
                  min="0"
                  step="1"
                  value={form.displayOrder}
                  onChange={handleFieldChange}
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-slate-400">
                  Lower numbers appear first.
                </p>
              </div>

              <div>
                <label htmlFor="isActive" className={labelClass}>
                  Slide Visibility
                </label>

                <select
                  id="isActive"
                  name="isActive"
                  value={String(form.isActive)}
                  onChange={handleFieldChange}
                  className={inputClass}
                >
                  <option value="true">Active — show on homepage</option>

                  <option value="false">Inactive — hide from homepage</option>
                </select>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row">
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
                  ? "Save Changes"
                  : "Create Hero Slide"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60"
            >
              <RotateCcw size={16} />
              Reset Form
            </button>
          </div>
        </form>
      </section>

      {/* Existing Hero Slides */}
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
              Manage, reorder, activate, or remove your homepage banners.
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

        {/* Slide Count */}
        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-5 py-4 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
            <Monitor size={19} className="text-emerald-700" />
          </div>

          <div>
            <p className="text-sm font-bold text-slate-900">
              {slides.length} configured{" "}
              {slides.length === 1 ? "slide" : "slides"}
            </p>

            <p className="mt-0.5 text-xs text-slate-500">
              {slides.filter((slide) => slide.isActive).length} active ·{" "}
              {slides.filter((slide) => !slide.isActive).length} inactive
            </p>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="grid gap-5 xl:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
              >
                <div className="h-52 animate-pulse bg-slate-100" />

                <div className="space-y-3 p-5">
                  <div className="h-3 w-28 animate-pulse rounded bg-slate-100" />
                  <div className="h-6 w-2/3 animate-pulse rounded bg-slate-100" />
                  <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                  <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : slides.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white px-5 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-50">
              <ImageIcon size={25} className="text-slate-300" />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900">
              No hero slides yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Create your first homepage banner using the form above. It will
              appear here after it has been saved.
            </p>

            <button
              type="button"
              onClick={() =>
                document
                  .getElementById("title")
                  ?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <Plus size={17} />
              Create First Slide
            </button>
          </div>
        ) : (
          <div className="grid gap-5 xl:grid-cols-2">
            {[...slides]
              .sort((a, b) => a.displayOrder - b.displayOrder || a.id - b.id)
              .map((slide, index, orderedSlides) => (
                <article
                  key={slide.id}
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:border-slate-200 hover:shadow-md"
                >
                  {/* Slide Preview */}
                  <div className="relative flex h-52 items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-4">
                    {slide.backgroundImageUrl && (
                      <Image
                        src={resolveImageUrl(slide.backgroundImageUrl)}
                        alt=""
                        fill
                        sizes="(max-width: 1280px) 100vw, 50vw"
                        className="object-cover opacity-35"
                      />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950/60 via-transparent to-emerald-950/20" />

                    {slide.foregroundImageUrl ? (
                      <Image
                        src={resolveImageUrl(slide.foregroundImageUrl)}
                        alt={slide.title}
                        fill
                        sizes="(max-width: 1280px) 100vw, 50vw"
                        className="relative z-10 h-full max-w-[55%] object-contain"
                      />
                    ) : (
                      <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-white/10 backdrop-blur-sm">
                        <ImageIcon size={38} className="text-emerald-300" />
                      </div>
                    )}

                    <div className="absolute left-4 top-4 z-20 rounded-full border border-white/10 bg-slate-900/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
                      Order: {slide.displayOrder}
                    </div>

                    <div
                      className={`absolute right-4 top-4 z-20 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${
                        slide.isActive
                          ? "bg-emerald-400 text-emerald-950"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {slide.isActive ? (
                        <Eye size={12} />
                      ) : (
                        <EyeOff size={12} />
                      )}

                      {slide.isActive ? "Active" : "Inactive"}
                    </div>
                  </div>

                  {/* Slide Details */}
                  <div className="p-5 sm:p-6">
                    <div className="mb-4">
                      {slide.label && (
                        <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                          {slide.label}
                        </p>
                      )}

                      <h3 className="mt-2 break-words text-xl font-black tracking-tight text-slate-900">
                        {slide.title}
                      </h3>

                      {slide.subtitle && (
                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
                          {slide.subtitle}
                        </p>
                      )}
                    </div>

                    {/* Slide Metadata */}
                    <div className="mb-5 flex flex-wrap gap-2">
                      <span className="rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
                        {slide.backgroundStyle} gradient
                      </span>

                      <span className="rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
                        {slide.foregroundImageUrl
                          ? "Foreground image"
                          : "No foreground image"}
                      </span>

                      <span className="rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
                        {slide.backgroundImageUrl
                          ? "Background image"
                          : "No background image"}
                      </span>
                    </div>

                    {/* Buttons Preview */}
                    <div className="mb-5 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                      <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Button Preview
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {slide.primaryButtonText && (
                          <span className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white">
                            {slide.primaryButtonText}
                          </span>
                        )}

                        {slide.secondaryButtonText && (
                          <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700">
                            {slide.secondaryButtonText}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => startEditing(slide)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={busyId === slide.id}
                        onClick={() => void toggleStatus(slide)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                      >
                        {slide.isActive ? (
                          <EyeOff size={14} />
                        ) : (
                          <Eye size={14} />
                        )}

                        {busyId === slide.id
                          ? "Please wait..."
                          : slide.isActive
                            ? "Deactivate"
                            : "Activate"}
                      </button>

                      <button
                        type="button"
                        disabled={busyId !== null || index === 0}
                        onClick={() => void moveSlide(slide, -1)}
                        className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label={`Move ${slide.title} up`}
                      >
                        <ArrowUp size={14} />
                      </button>

                      <button
                        type="button"
                        disabled={
                          busyId !== null || index === orderedSlides.length - 1
                        }
                        onClick={() => void moveSlide(slide, 1)}
                        className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label={`Move ${slide.title} down`}
                      >
                        <ArrowDown size={14} />
                      </button>

                      <button
                        type="button"
                        disabled={busyId === slide.id}
                        onClick={() => void deleteSlide(slide)}
                        className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-red-100 bg-white px-3 py-2.5 text-xs font-bold text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
          </div>
        )}
      </section>

      {/* Footer Information */}
      <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
          <ShieldCheck size={19} className="text-emerald-700" />
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Homepage Display Settings
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Only active slides should be displayed on the homepage. Use the
            ordering controls to determine their sequence. Changes are saved
            through your existing hero slide API.
          </p>
        </div>
      </div>
    </div>
  );
}
