"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Clock3,
  ImageIcon,
  Package,
  RefreshCw,
  ShieldCheck,
  Store,
  XCircle,
} from "lucide-react";

import {
  getPendingProductRevisions,
  approveProductRevision,
  rejectProductRevision,
} from "@/features/product/services/prod";

import HeaderCard from "@/components/cards/AdminHeroCard";
import { getImageUrl } from "@/lib/imageUrl";

type ProductImage = {
  id?: number;
  url?: string;
  publicId?: string | null;
  sortOrder?: number;
  isPrimary?: boolean;
  isRevisionUpload?: boolean;
};

type ProductDetails = {
  id: number;
  title: string;
  description: string;
  price: number | string;
  stock: number;
  categoryId?: number;
  imageUrl?: string | null;
  colors?: string[];
  status?: string;
  category?: {
    id?: number;
    name: string;
  };
  seller?: {
    id?: number;
    name?: string;
  };
  images?: ProductImage[];
};

type ProductRevision = {
  id: number;
  productId: number;
  sellerId: number;
  title: string;
  description: string;
  price: number | string;
  categoryId: number;
  imageUrl: string;
  stock: number;
  colors?: string[];
  images?: ProductImage[];
  createdAt?: string;
  updatedAt?: string;
  product?: ProductDetails;
  seller?: {
    id?: number;
    name?: string;
  };
  category?: {
    id?: number;
    name: string;
  };
};

type RevisionAction = "approve" | "reject";

function formatPrice(price: number | string | undefined) {
  return `GH₵ ${Number(price ?? 0).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getImages(
  images?: ProductImage[],
  fallbackImage?: string | null,
): ProductImage[] {
  const validImages = (images ?? [])
    .filter((image) => Boolean(image.url))
    .sort((a, b) => {
      if (a.isPrimary && !b.isPrimary) return -1;
      if (!a.isPrimary && b.isPrimary) return 1;

      return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
    });

  if (validImages.length > 0) {
    return validImages;
  }

  return fallbackImage ? [{ url: fallbackImage, isPrimary: true }] : [];
}

function formatDate(date?: string) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getRevisionList(data: unknown): ProductRevision[] {
  if (Array.isArray(data)) {
    return data as ProductRevision[];
  }

  if (data && typeof data === "object") {
    const result = data as {
      revisions?: ProductRevision[];
      data?: ProductRevision[] | { revisions?: ProductRevision[] };
    };

    if (Array.isArray(result.revisions)) {
      return result.revisions;
    }

    if (Array.isArray(result.data)) {
      return result.data;
    }

    if (
      result.data &&
      typeof result.data === "object" &&
      Array.isArray(result.data.revisions)
    ) {
      return result.data.revisions;
    }
  }

  return [];
}

function RevisionImageGallery({
  images,
  fallbackImage,
  title,
}: {
  images?: ProductImage[];
  fallbackImage?: string | null;
  title: string;
}) {
  const productImages = getImages(images, fallbackImage);

  if (productImages.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-xl bg-slate-100 text-slate-400">
        <ImageIcon size={32} />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {productImages.map((image, index) => (
        <div
          key={`${image.url}-${index}`}
          className="relative aspect-square overflow-hidden rounded-xl bg-slate-100"
        >
          <Image
            src={getImageUrl(image.url!)}
            alt={`${title} image ${index + 1}`}
            fill
            unoptimized
            sizes="(max-width: 640px) 45vw, 180px"
            className="object-cover"
          />

          {image.isPrimary && (
            <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2 py-1 text-[10px] font-bold text-emerald-700 shadow-sm">
              Primary
            </span>
          )}

          {image.isRevisionUpload && (
            <span className="absolute right-2 top-2 rounded-full bg-blue-600 px-2 py-1 text-[10px] font-bold text-white shadow-sm">
              New
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function DetailRow({
  label,
  current,
  proposed,
  changed,
}: {
  label: string;
  current: string;
  proposed: string;
  changed: boolean;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 border-b border-slate-100 py-4 last:border-b-0 sm:grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)]">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <div className="min-w-0">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400 sm:hidden">
          Current
        </p>

        <p className="break-words text-sm leading-6 text-slate-600">
          {current || "—"}
        </p>
      </div>

      <div
        className={`min-w-0 rounded-lg p-2 sm:p-0 ${
          changed ? "bg-amber-50 sm:bg-transparent" : ""
        }`}
      >
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400 sm:hidden">
          Proposed
        </p>

        <p
          className={`break-words text-sm leading-6 ${
            changed ? "font-semibold text-amber-800" : "text-slate-600"
          }`}
        >
          {proposed || "—"}
        </p>

        {changed && (
          <span className="mt-1 inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
            Changed
          </span>
        )}
      </div>
    </div>
  );
}

export default function AdminProductRevisionsPage() {
  const [revisions, setRevisions] = useState<ProductRevision[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [processingAction, setProcessingAction] =
    useState<RevisionAction | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadRevisions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPendingProductRevisions();

      setRevisions(getRevisionList(response));
    } catch (err) {
      console.error("Failed to load product revisions:", err);

      setError("Unable to load pending product revisions. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRevisions();
  }, [loadRevisions]);

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(() => {
      setNotice("");
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [notice]);

  const handleDecision = async (revisionId: number, action: RevisionAction) => {
    try {
      setProcessingId(revisionId);
      setProcessingAction(action);
      setError("");
      setNotice("");

      if (action === "approve") {
        await approveProductRevision(revisionId);
      } else {
        await rejectProductRevision(revisionId);
      }

      setRevisions((current) =>
        current.filter((revision) => revision.id !== revisionId),
      );

      setNotice(
        action === "approve"
          ? "Product revision approved. The proposed changes have been applied."
          : "Product revision rejected. The existing product remains unchanged.",
      );
    } catch (err) {
      console.error("Failed to process product revision:", err);

      setError(
        action === "approve"
          ? "Unable to approve this revision. Please try again."
          : "Unable to reject this revision. Please try again.",
      );
    } finally {
      setProcessingId(null);
      setProcessingAction(null);
    }
  };

  return (
    <div className="min-h-full">
      <HeaderCard
        icon={ShieldCheck}
        title="Product Revisions"
        description="Compare sellers' proposed edits with existing products before deciding whether the changes should go live."
        rightContent={
          <div className="hidden shrink-0 sm:block">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Pending Revisions
              </p>

              <div className="mt-2 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />

                <span className="text-sm font-semibold text-white">
                  {revisions.length}{" "}
                  {revisions.length === 1 ? "revision" : "revisions"} awaiting
                  review
                </span>
              </div>
            </div>
          </div>
        }
      />

      {notice && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />

          <p className="flex-1 font-medium">{notice}</p>

          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 transition hover:bg-emerald-100"
          >
            <XCircle size={16} />
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <p className="flex-1">{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
            className="rounded-lg p-1 transition hover:bg-red-100"
          >
            <XCircle size={16} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="h-5 w-48 rounded bg-slate-100" />

              <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="h-48 rounded-xl bg-slate-100" />
                <div className="h-48 rounded-xl bg-slate-100" />
              </div>

              <div className="mt-5 space-y-3">
                <div className="h-12 rounded-lg bg-slate-100" />
                <div className="h-12 rounded-lg bg-slate-100" />
                <div className="h-12 rounded-lg bg-slate-100" />
              </div>

              <div className="mt-5 h-12 rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      ) : error && revisions.length === 0 ? (
        <section className="rounded-2xl border border-slate-100 bg-white px-5 py-14 text-center shadow-sm sm:px-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <AlertCircle size={26} className="text-red-500" />
          </div>

          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Could not load revisions
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Something went wrong while retrieving pending product revisions.
          </p>

          <button
            type="button"
            onClick={() => void loadRevisions()}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </section>
      ) : revisions.length === 0 ? (
        <section className="rounded-2xl border border-slate-100 bg-white px-5 py-14 text-center shadow-sm sm:px-8 sm:py-16">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
            <CheckCircle2 size={32} className="text-emerald-600" />
          </div>

          <p className="mt-5 text-xs font-bold uppercase tracking-widest text-emerald-700">
            All caught up
          </p>

          <h2 className="mt-2 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
            No pending product revisions
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 sm:text-base">
            Approved products with proposed seller edits will appear here for
            review.
          </p>

          <Link
            href="/dashboard"
            className="mx-auto mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
          >
            Back to Dashboard
            <ArrowRight size={16} />
          </Link>
        </section>
      ) : (
        <>
          <section className="mb-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Marketplace Management
                </p>

                <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                  Proposed Product Changes
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  The live product stays unchanged until you approve a revision.
                </p>
              </div>

              <div className="flex w-fit items-center gap-2 rounded-full bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">
                <Clock3 size={14} />
                {revisions.length}{" "}
                {revisions.length === 1
                  ? "pending revision"
                  : "pending revisions"}
              </div>
            </div>
          </section>

          <div className="space-y-6">
            {revisions.map((revision) => {
              const current = revision.product;
              const isProcessing = processingId === revision.id;

              const currentImages = getImages(
                current?.images,
                current?.imageUrl,
              );

              const proposedImages = getImages(
                revision.images,
                revision.imageUrl,
              );

              const currentCategory =
                current?.category?.name ??
                (current?.categoryId
                  ? `Category #${current.categoryId}`
                  : "Not specified");

              const proposedCategory =
                revision.category?.name ??
                (revision.categoryId
                  ? `Category #${revision.categoryId}`
                  : "Not specified");

              const currentColors = current?.colors?.length
                ? current.colors.join(", ")
                : "Not specified";

              const proposedColors = revision.colors?.length
                ? revision.colors.join(", ")
                : "Not specified";

              return (
                <article
                  key={revision.id}
                  className={`overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition ${
                    isProcessing ? "opacity-70" : "hover:shadow-md"
                  }`}
                >
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                            <Clock3 size={12} />
                            Pending Revision
                          </span>

                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                            Product #{revision.productId}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-slate-900 sm:text-xl">
                          {current?.title || revision.title}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          Revision submitted {formatDate(revision.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
                        <Store size={17} className="text-emerald-700" />

                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                            Seller
                          </p>

                          <p className="text-sm font-semibold text-slate-800">
                            {revision.seller?.name ||
                              current?.seller?.name ||
                              `Seller #${revision.sellerId}`}
                          </p>
                        </div>
                      </div>
                    </div>

                    {!current ? (
                      <div
                        role="alert"
                        className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
                      >
                        The current product details were not included in this
                        revision response. The backend must return the
                        associated product so the admin can compare changes
                        safely.
                      </div>
                    ) : (
                      <>
                        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                          <section className="min-w-0 rounded-xl border border-slate-200 p-4">
                            <div className="mb-4 flex items-center justify-between gap-2">
                              <div>
                                <h4 className="font-bold text-slate-900">
                                  Current Product
                                </h4>

                                <p className="mt-1 text-xs text-slate-500">
                                  Currently live
                                </p>
                              </div>

                              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-600">
                                Existing
                              </span>
                            </div>

                            <RevisionImageGallery
                              images={currentImages}
                              title={current.title}
                            />
                          </section>

                          <section className="min-w-0 rounded-xl border border-amber-200 bg-amber-50/30 p-4">
                            <div className="mb-4 flex items-center justify-between gap-2">
                              <div>
                                <h4 className="font-bold text-slate-900">
                                  Proposed Changes
                                </h4>

                                <p className="mt-1 text-xs text-slate-500">
                                  Awaiting your approval
                                </p>
                              </div>

                              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-800">
                                Proposed
                              </span>
                            </div>

                            <RevisionImageGallery
                              images={proposedImages}
                              title={revision.title}
                            />
                          </section>
                        </div>

                        <section className="mt-6 overflow-hidden rounded-xl border border-slate-100">
                          <div className="grid grid-cols-1 gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3 sm:grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)]">
                            <p className="hidden text-xs font-bold uppercase tracking-wide text-slate-400 sm:block">
                              Field
                            </p>

                            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                              Current Details
                            </p>

                            <p className="text-xs font-bold uppercase tracking-wide text-amber-700">
                              Proposed Details
                            </p>
                          </div>

                          <div className="px-4">
                            <DetailRow
                              label="Title"
                              current={current.title}
                              proposed={revision.title}
                              changed={current.title !== revision.title}
                            />

                            <DetailRow
                              label="Description"
                              current={current.description}
                              proposed={revision.description}
                              changed={
                                current.description !== revision.description
                              }
                            />

                            <DetailRow
                              label="Price"
                              current={formatPrice(current.price)}
                              proposed={formatPrice(revision.price)}
                              changed={
                                Number(current.price) !== Number(revision.price)
                              }
                            />

                            <DetailRow
                              label="Category"
                              current={currentCategory}
                              proposed={proposedCategory}
                              changed={
                                Number(
                                  current.categoryId ?? current.category?.id,
                                ) !== Number(revision.categoryId)
                              }
                            />

                            <DetailRow
                              label="Colors"
                              current={currentColors}
                              proposed={proposedColors}
                              changed={currentColors !== proposedColors}
                            />
                          </div>
                        </section>

                        <div className="mt-4 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
                          <Package
                            size={18}
                            className="mt-0.5 shrink-0 text-blue-700"
                          />

                          <div>
                            <p className="text-sm font-bold text-blue-900">
                              Stock is managed separately
                            </p>

                            <p className="mt-1 text-xs leading-5 text-blue-800">
                              Current stock: {current.stock}. Proposed stock
                              recorded with this revision: {revision.stock}.
                              Stock changes should apply immediately and must
                              not be overwritten when approving product edits.
                            </p>
                          </div>
                        </div>
                      </>
                    )}

                    <div className="mt-6 border-t border-slate-100 pt-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            Review revision #{revision.id}
                          </p>

                          <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">
                            Approving applies the proposed product details.
                            Rejecting discards the proposed changes and
                            preserves the current product.
                          </p>

                          <Link
                            href={`/shop/products/${revision.productId}`}
                            className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                          >
                            View live product
                            <ArrowRight size={13} />
                          </Link>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:flex">
                          <button
                            type="button"
                            onClick={() =>
                              void handleDecision(revision.id, "reject")
                            }
                            disabled={isProcessing}
                            className="inline-flex min-w-[120px] items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isProcessing && processingAction === "reject" ? (
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-200 border-t-red-600" />
                            ) : (
                              <XCircle size={17} />
                            )}
                            Reject
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              void handleDecision(revision.id, "approve")
                            }
                            disabled={isProcessing || !current}
                            title={
                              !current
                                ? "The current product must be returned by the backend before approval."
                                : undefined
                            }
                            className="inline-flex min-w-[120px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isProcessing && processingAction === "approve" ? (
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-300 border-t-white" />
                            ) : (
                              <CheckCircle2 size={17} />
                            )}
                            Approve
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
