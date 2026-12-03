
"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Image as ImageIcon,
  LayoutDashboard,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";

import HeaderCard from "@/components/cards/AdminHeroCard";
import Modal, { type ModalType } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import {
  useDeleteHeroSlide,
  useHeroSlides,
} from "@/features/hero/hooks/useHeroSlides";
import type { HeroSlide } from "@/features/hero/services/hero";
import { HeroSlideForm } from "@/features/hero/components/HeroSlideForm";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(
  /\/api\/?$/,
  "",
);

function resolveImageUrl(url: string | null) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

function getErrorMessage(error: unknown) {
  const err = error as {
    response?: { data?: { message?: string; error?: string } };
    message?: string;
  };
  return (
    err.response?.data?.message ||
    err.response?.data?.error ||
    err.message ||
    "Something went wrong."
  );
}

export default function HeroSectionAdminPage() {
  const {
    data: slides = [],
    isLoading,
    isFetching,
    error: queryError,
    refetch,
  } = useHeroSlides();

  const deleteMutation = useDeleteHeroSlide();

  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [modal, setModal] = useState<ModalType | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const showMessage = (message: string) => {
    setModal({
      message,
      singleButton: true,
      open: true,
      onConfirm: () => setModal(null),
    });
  };

  const handleStartEdit = (slide: HeroSlide) => {
    if (busyId !== null) return;
    setEditingSlide(slide);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (slide: HeroSlide) => {
    if (busyId !== null) return;

    setModal({
      message: "Are you sure you want to delete this hero slide?",
      singleButton: false,
      open: true,
      onCancel: () => setModal(null),
      onConfirm: async () => {
        setBusyId(slide.id);
        try {
          await deleteMutation.mutateAsync(slide.id);
          if (editingSlide?.id === slide.id) {
            setEditingSlide(null);
          }
          showMessage("Hero slide deleted successfully.");
        } catch (error) {
          showMessage(getErrorMessage(error));
        } finally {
          setBusyId(null);
        }
      },
    });
  };

  return (
    <div className="min-h-full min-w-0 space-y-5">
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

      <HeroSlideForm
        editingSlide={editingSlide}
        onCancelEdit={() => setEditingSlide(null)}
        onSaved={showMessage}
        onError={showMessage}
      />

      <section className="min-w-0">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900">
              Existing Slides
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {slides.length} {slides.length === 1 ? "slide" : "slides"}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="shrink-0"
          >
            <RefreshCw
              size={14}
              className={`mr-1.5 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>

        {queryError && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700"
          >
            <span className="min-w-0 break-words">
              {getErrorMessage(queryError)}
            </span>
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
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="min-w-0 animate-pulse overflow-hidden rounded-xl border border-slate-100 bg-white"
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
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            {slides.map((slide) => (
              <article
                key={slide.id}
                className="min-w-0 overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm"
              >
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3">
                  <div className="min-w-0">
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

                  <div className="min-w-0">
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

                <div className="min-w-0 p-4">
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

                  <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleStartEdit(slide)}
                      disabled={busyId !== null}
                      className="bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    >
                      <Pencil size={13} className="mr-1.5" />
                      Edit
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(slide)}
                      disabled={busyId !== null}
                      className="border-red-100 text-red-600 hover:bg-red-50"
                    >
                      {busyId === slide.id ? (
                        <RefreshCw size={13} className="mr-1.5 animate-spin" />
                      ) : (
                        <Trash2 size={13} className="mr-1.5" />
                      )}
                      Delete
                    </Button>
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
