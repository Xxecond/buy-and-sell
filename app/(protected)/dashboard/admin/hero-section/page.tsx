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
  X,
} from "lucide-react";

import HeaderCard from "@/components/cards/AdminHeroCard";

type HeroSlide = {
  id: number;
  backgroundImageUrl: string | null;
  foregroundImageUrl: string | null;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const inputClass =
  "block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:font-semibold file:text-emerald-800 transition hover:file:bg-emerald-100";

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
  const [editingId, setEditingId] = useState<number | null>(null);

  const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
  const [foregroundFile, setForegroundFile] = useState<File | null>(null);

  const [backgroundPreview, setBackgroundPreview] = useState("");
  const [foregroundPreview, setForegroundPreview] = useState("");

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

    if (!editingId && !backgroundFile && !foregroundFile) {
      setError("Please select at least one image to upload.");
      return;
    }

    if (
      editingId &&
      !backgroundFile &&
      !foregroundFile &&
      !backgroundPreview &&
      !foregroundPreview
    ) {
      setError("Please select at least one image.");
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
            ? "Hero images updated successfully."
            : "Hero images uploaded successfully."),
      );

      resetForm();
      await fetchSlides();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save hero images.",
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

  return (
    <div className="min-h-full space-y-7">
      <HeaderCard
        icon={LayoutDashboard}
        title="Homepage Hero Images"
        description="Upload and manage the background and foreground images displayed in your homepage hero slider."
        rightContent={
          <div className="hidden shrink-0 sm:block">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Homepage
              </p>

              <p className="mt-2 text-sm font-semibold text-white">
                Image Management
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

      {/* Image Upload Form */}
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
                {editingId !== null ? "Update Images" : "Upload Images"}
              </p>

              <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                {editingId !== null ? "Edit Hero Images" : "Add Hero Images"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {editingId !== null
                  ? `Editing slide #${editingId}`
                  : "Select a background image, foreground image, or both."}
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

        <form onSubmit={handleSubmit} className="space-y-6">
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
                    The image behind your hero content.
                  </p>
                </div>
              </div>

              <input
                id="backgroundImage"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => handleFileChange(event, "background")}
                className={inputClass}
              />

              <p className="mt-2 text-xs leading-5 text-slate-400">
                JPG, PNG, or WebP. Maximum size: 5 MB.
              </p>

              {backgroundPreview && (
                <div className="mt-4">
                  <Image
                    src={backgroundPreview}
                    alt="Background image preview"
                    width={960}
                    height={320}
                    unoptimized
                    className="h-44 w-full rounded-xl border border-slate-200 bg-white object-cover"
                  />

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
                    The image layered over your banner.
                  </p>
                </div>
              </div>

              <input
                id="foregroundImage"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => handleFileChange(event, "foreground")}
                className={inputClass}
              />

              <p className="mt-2 text-xs leading-5 text-slate-400">
                JPG, PNG, or WebP. Transparent PNG images are supported.
              </p>

              {foregroundPreview && (
                <div className="mt-4">
                  <Image
                    src={foregroundPreview}
                    alt="Foreground image preview"
                    width={960}
                    height={320}
                    unoptimized
                    className="h-44 w-full rounded-xl border border-slate-200 bg-white object-contain"
                  />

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
                  ? "Save Image Changes"
                  : "Upload Hero Images"}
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
              Preview, update, or delete your existing hero images.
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
              Manage the images associated with your homepage banners.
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
              Upload your first background or foreground image using the form
              above.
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

                    <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white sm:h-44">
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

                    <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white sm:h-44">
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

                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900">
                      {slide.title || `Hero Slide #${slide.id}`}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Slide ID: {slide.id}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {slide.backgroundImageUrl
                        ? "Background uploaded"
                        : "No background image"}
                      {" · "}
                      {slide.foregroundImageUrl
                        ? "Foreground uploaded"
                        : "No foreground image"}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => startEditing(slide)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
                    >
                      <Pencil size={14} />
                      Edit Images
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
            Hero Image Management
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Upload a background image, a foreground image, or both. When editing
            an existing slide, only the images you select will be sent as
            replacements. Clearing a preview does not delete an image already
            saved on the server.
          </p>
        </div>
      </div>
    </div>
  );
}
