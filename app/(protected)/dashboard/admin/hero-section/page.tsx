"use client";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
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
  async function fetchSlides() {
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
  }
  useEffect(() => {
    fetchSlides();
  }, []);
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
    const backgroundInput = document.getElementById(
      "backgroundImage",
    ) as HTMLInputElement | null;
    const foregroundInput = document.getElementById(
      "foregroundImage",
    ) as HTMLInputElement | null;
    if (backgroundInput) backgroundInput.value = "";
    if (foregroundInput) foregroundInput.value = "";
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
    const backgroundInput = document.getElementById(
      "backgroundImage",
    ) as HTMLInputElement | null;
    const foregroundInput = document.getElementById(
      "foregroundImage",
    ) as HTMLInputElement | null;
    if (backgroundInput) backgroundInput.value = "";
    if (foregroundInput) foregroundInput.value = "";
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
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8">
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
            Shoply Marketplace
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            Homepage Hero Slider
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Manage the banners displayed on your homepage. Update the content,
            upload images, control visibility, and arrange the slide order.
          </p>
        </header>
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}
        {message && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            {message}
          </div>
        )}
        <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">
                {editingId ? "Edit Hero Slide" : "Create Hero Slide"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {editingId
                  ? `Editing slide #${editingId}`
                  : "Add a new banner to your homepage."}
              </p>
            </div>
            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50"
              >
                Cancel Editing
              </button>
            )}
          </div>
          <form onSubmit={handleSubmit} className="space-y-7">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="label"
                  className="mb-2 block text-sm font-semibold"
                >
                  Small Label
                </label>
                <input
                  id="label"
                  name="label"
                  value={form.label}
                  onChange={handleFieldChange}
                  maxLength={100}
                  placeholder="SHOPLY MARKETPLACE"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              <div>
                <label
                  htmlFor="backgroundStyle"
                  className="mb-2 block text-sm font-semibold"
                >
                  Background Gradient
                </label>
                <select
                  id="backgroundStyle"
                  name="backgroundStyle"
                  value={form.backgroundStyle}
                  onChange={handleFieldChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-600"
                >
                  {backgroundOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-semibold"
              >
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
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>
            <div>
              <label
                htmlFor="subtitle"
                className="mb-2 block text-sm font-semibold"
              >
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
                className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <label
                  htmlFor="backgroundImage"
                  className="mb-2 block text-sm font-semibold"
                >
                  Background Image
                </label>
                <p className="mb-4 text-xs leading-5 text-slate-500">
                  Optional. Appears behind the hero content. Maximum 5 MB. JPG,
                  PNG, or WebP.
                </p>
                <input
                  id="backgroundImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => handleFileChange(event, "background")}
                  className="block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:font-semibold file:text-emerald-800 hover:file:bg-emerald-100"
                />
                {backgroundPreview && (
                  <div className="mt-4">
                    <img
                      src={backgroundPreview}
                      alt="Background preview"
                      className="h-44 w-full rounded-xl border border-slate-200 object-cover"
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
                      className="mt-2 text-xs font-semibold text-red-600 hover:underline"
                    >
                      Clear selection
                    </button>
                    {editingId !== null && (
                      <p className="mt-2 text-xs text-slate-500">
                        Clearing this preview does not remove the saved image.
                        Upload a replacement to change it.
                      </p>
                    )}
                  </div>
                )}
              </div>
              <div className="rounded-xl border border-slate-200 p-4">
                <label
                  htmlFor="foregroundImage"
                  className="mb-2 block text-sm font-semibold"
                >
                  Foreground Image
                </label>
                <p className="mb-4 text-xs leading-5 text-slate-500">
                  Optional. Appears on the right side of the hero banner.
                  Transparent PNG images can work especially well.
                </p>
                <input
                  id="foregroundImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => handleFileChange(event, "foreground")}
                  className="block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:font-semibold file:text-emerald-800 hover:file:bg-emerald-100"
                />
                {foregroundPreview && (
                  <div className="mt-4">
                    <img
                      src={foregroundPreview}
                      alt="Foreground preview"
                      className="h-44 w-full rounded-xl border border-slate-200 bg-slate-50 object-contain"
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
                      className="mt-2 text-xs font-semibold text-red-600 hover:underline"
                    >
                      Clear selection
                    </button>
                    {editingId !== null && (
                      <p className="mt-2 text-xs text-slate-500">
                        Clearing this preview does not remove the saved image.
                        Upload a replacement to change it.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div>
              <h3 className="mb-4 text-lg font-bold">Primary Button</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="primaryButtonText"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Button Text
                  </label>
                  <input
                    id="primaryButtonText"
                    name="primaryButtonText"
                    value={form.primaryButtonText}
                    onChange={handleFieldChange}
                    maxLength={100}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="primaryButtonLink"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Button Link
                  </label>
                  <input
                    id="primaryButtonLink"
                    name="primaryButtonLink"
                    value={form.primaryButtonLink}
                    onChange={handleFieldChange}
                    maxLength={500}
                    placeholder="/shop/products"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            </div>
            <div>
              <h3 className="mb-4 text-lg font-bold">Secondary Button</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="secondaryButtonText"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Button Text
                  </label>
                  <input
                    id="secondaryButtonText"
                    name="secondaryButtonText"
                    value={form.secondaryButtonText}
                    onChange={handleFieldChange}
                    maxLength={100}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="secondaryButtonLink"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Button Link
                  </label>
                  <input
                    id="secondaryButtonLink"
                    name="secondaryButtonLink"
                    value={form.secondaryButtonLink}
                    onChange={handleFieldChange}
                    maxLength={500}
                    placeholder="/categories"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="displayOrder"
                  className="mb-2 block text-sm font-semibold"
                >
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
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Lower numbers appear first.
                </p>
              </div>
              <div>
                <label
                  htmlFor="isActive"
                  className="mb-2 block text-sm font-semibold"
                >
                  Slide Visibility
                </label>
                <select
                  id="isActive"
                  name="isActive"
                  value={String(form.isActive)}
                  onChange={handleFieldChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-600"
                >
                  <option value="true">Active — show on homepage</option>
                  <option value="false">Inactive — hide from homepage</option>
                </select>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-6">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Create Hero Slide"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Reset Form
              </button>
            </div>
          </form>
        </section>
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-black">Existing Hero Slides</h2>
              <p className="mt-1 text-sm text-slate-500">
                {slides.length} slide{slides.length === 1 ? "" : "s"} configured
              </p>
            </div>
            <button
              type="button"
              onClick={fetchSlides}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
              Loading hero slides...
            </div>
          ) : slides.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <h3 className="text-lg font-bold">No hero slides yet</h3>
              <p className="mt-2 text-sm text-slate-500">
                Use the form above to create your first homepage banner.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {[...slides]
                .sort((a, b) => a.displayOrder - b.displayOrder || a.id - b.id)
                .map((slide, index, orderedSlides) => (
                  <article
                    key={slide.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    <div className="relative flex h-52 items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4">
                      {slide.backgroundImageUrl && (
                        <img
                          src={resolveImageUrl(slide.backgroundImageUrl)}
                          alt=""
                          className="absolute inset-0 h-full w-full object-cover opacity-30"
                        />
                      )}
                      {slide.foregroundImageUrl ? (
                        <img
                          src={resolveImageUrl(slide.foregroundImageUrl)}
                          alt={slide.title}
                          className="relative z-10 h-full max-w-[55%] object-contain"
                        />
                      ) : (
                        <span
                          className="relative z-10 text-7xl"
                          aria-hidden="true"
                        >
                          👕
                        </span>
                      )}
                      <div className="absolute left-4 top-4 z-20 rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-700 shadow">
                        Order: {slide.displayOrder}
                      </div>
                      <div
                        className={`absolute right-4 top-4 z-20 rounded-full px-3 py-1 text-xs font-bold ${
                          slide.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {slide.isActive ? "Active" : "Inactive"}
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="mb-3">
                        {slide.label && (
                          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                            {slide.label}
                          </p>
                        )}
                        <h3 className="mt-2 text-xl font-black">
                          {slide.title}
                        </h3>
                        {slide.subtitle && (
                          <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                            {slide.subtitle}
                          </p>
                        )}
                      </div>
                      <div className="mb-4 flex flex-wrap gap-2 text-xs text-slate-500">
                        <span className="rounded-lg bg-slate-100 px-3 py-2">
                          {slide.backgroundStyle} gradient
                        </span>
                        <span className="rounded-lg bg-slate-100 px-3 py-2">
                          {slide.foregroundImageUrl
                            ? "Foreground image"
                            : "No foreground image"}
                        </span>
                        <span className="rounded-lg bg-slate-100 px-3 py-2">
                          {slide.backgroundImageUrl
                            ? "Background image"
                            : "No background image"}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                        <button
                          type="button"
                          onClick={() => startEditing(slide)}
                          className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busyId === slide.id}
                          onClick={() => toggleStatus(slide)}
                          className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                        >
                          {busyId === slide.id
                            ? "Please wait..."
                            : slide.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === slide.id || index === 0}
                          onClick={() => moveSlide(slide, -1)}
                          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`Move ${slide.title} up`}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={
                            busyId === slide.id ||
                            index === orderedSlides.length - 1
                          }
                          onClick={() => moveSlide(slide, 1)}
                          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`Move ${slide.title} down`}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          disabled={busyId === slide.id}
                          onClick={() => deleteSlide(slide)}
                          className="ml-auto rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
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
    </main>
  );
}
