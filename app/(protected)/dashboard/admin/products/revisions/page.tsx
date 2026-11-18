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
  RefreshCw,
  ShieldCheck,
  Store,
  XCircle,
} from "lucide-react";

import {
  getPendingProductRevisions,
  approveProductRevision,
  rejectProductRevision,
  type ProductRevision,
} from "@/features/product/services/adminProd";

import HeaderCard from "@/components/cards/AdminHeroCard";
import Modal from "@/components/ui/Modal";
import { getImageUrl } from "@/lib/imageUrl";

type RevisionAction = "approve" | "reject";

function formatPrice(price: number | string) {
  return `GH₵ ${Number(price).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(date?: string) {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return parsed.toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getImages(
  images?: ProductRevision["images"],
  fallback?: string | null,
) {
  const validImages = (images ?? [])
    .filter((image) => Boolean(image.url))
    .sort((a, b) => {
      if (a.isPrimary && !b.isPrimary) return -1;
      if (!a.isPrimary && b.isPrimary) return 1;

      return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
    });

  return validImages.length
    ? validImages
    : fallback
      ? [{ url: fallback, isPrimary: true }]
      : [];
}

function ImageGallery({
  images,
  fallback,
  title,
}: {
  images?: ProductRevision["images"];
  fallback?: string | null;
  title: string;
}) {
  const productImages = getImages(images, fallback);

  if (!productImages.length) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-xl bg-slate-100 text-slate-400">
        <ImageIcon size={30} />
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
            <span className="absolute bottom-2 left-2 rounded-full bg-white px-2 py-1 text-[10px] font-bold text-emerald-700">
              Primary
            </span>
          )}

          {image.isRevisionUpload && (
            <span className="absolute right-2 top-2 rounded-full bg-blue-600 px-2 py-1 text-[10px] font-bold text-white">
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
}: {
  label: string;
  current: string;
  proposed: string;
}) {
  const changed = current !== proposed;

  return (
    <div className="grid grid-cols-1 gap-2 border-b border-slate-100 py-3 last:border-0 sm:grid-cols-[100px_1fr_1fr] sm:gap-4">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <div>
        <p className="mb-1 text-[10px] font-semibold text-slate-400 sm:hidden">
          Current
        </p>

        <p className="break-words text-sm leading-6 text-slate-600">
          {current || "—"}
        </p>
      </div>

      <div className={changed ? "rounded-lg bg-amber-50 p-2 sm:bg-transparent sm:p-0" : ""}>
        <p className="mb-1 text-[10px] font-semibold text-slate-400 sm:hidden">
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
          <span className="mt-1 inline-block text-[10px] font-bold text-amber-700">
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

  const [confirmation, setConfirmation] = useState<{
    revisionId: number;
    action: RevisionAction;
  } | null>(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadRevisions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPendingProductRevisions();

      setRevisions(data);
    } catch (err) {
      console.error("Failed to load revisions:", err);
      setError("Unable to load product revisions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRevisions();
  }, [loadRevisions]);

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(() => setNotice(""), 4000);

    return () => window.clearTimeout(timeout);
  }, [notice]);

  const handleDecision = async () => {
    if (!confirmation) return;

    const { revisionId, action } = confirmation;

    try {
      setProcessingId(revisionId);
      setConfirmation(null);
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
          ? "Product revision approved."
          : "Product revision rejected.",
      );
    } catch (err) {
      console.error("Revision action failed:", err);

      setError(`Unable to ${action} product revision. Please try again.`);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="min-h-full">
      <HeaderCard
        icon={ShieldCheck}
        title="Product Revisions"
        description="Review and approve proposed seller changes."
        rightContent={
          <div className="hidden rounded-xl border border-white/10 bg-white/5 px-4 py-3 sm:block">
            <p className="text-xs text-slate-400">Pending Revisions</p>
            <p className="mt-1 text-xl font-bold text-white">
              {revisions.length}
            </p>
          </div>
        }
      />

      {/* Modal */}
      {confirmation && (
        <Modal
          message={
            confirmation.action === "approve"
              ? "Approve these product changes?"
              : "Reject this product revision?"
          }
          onCancel={() => setConfirmation(null)}
          onConfirm={() => void handleDecision()}
          singleButton={false}
          action
        />
      )}

      {/* Feedback */}
      {(notice || error) && (
        <div
          role={error ? "alert" : "status"}
          className={`mb-5 flex items-center gap-3 rounded-xl border p-3 text-sm ${
            error
              ? "border-red-100 bg-red-50 text-red-700"
              : "border-emerald-100 bg-emerald-50 text-emerald-700"
          }`}
        >
          {error ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}

          <p className="flex-1">{error || notice}</p>

          <button
            type="button"
            onClick={() => {
              setError("");
              setNotice("");
            }}
          >
            <XCircle size={17} />
          </button>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="space-y-5">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-2xl bg-white p-6"
            >
              <div className="h-5 w-40 rounded bg-slate-100" />
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="h-48 rounded-xl bg-slate-100" />
                <div className="h-48 rounded-xl bg-slate-100" />
              </div>
              <div className="mt-5 h-32 rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      ) : error && revisions.length === 0 ? (
        <div className="rounded-2xl bg-white px-5 py-12 text-center">
          <AlertCircle className="mx-auto text-red-500" size={30} />

          <p className="mt-3 font-bold text-slate-900">
            Failed to load revisions
          </p>

          <button
            type="button"
            onClick={() => void loadRevisions()}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      ) : revisions.length === 0 ? (
        <div className="rounded-2xl bg-white px-5 py-14 text-center">
          <CheckCircle2
            size={38}
            className="mx-auto text-emerald-600"
          />

          <h2 className="mt-4 text-lg font-bold text-slate-900">
            No pending revisions
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            You're all caught up.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              Pending Changes
            </h2>

            <span className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
              <Clock3 size={14} />
              {revisions.length} pending
            </span>
          </div>

          {revisions.map((revision) => {
            const current = revision.product;
            const isProcessing = processingId === revision.id;

            const currentCategory =
              current?.category?.name ?? "Not specified";

            const proposedCategory =
              revision.category?.name ?? "Not specified";

            const currentColors =
              current?.colors?.join(", ") || "Not specified";

            const proposedColors =
              revision.colors?.join(", ") || "Not specified";

            return (
              <article
                key={revision.id}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
              >
                <div className="p-5 sm:p-6">
                  {/* Product heading */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-700">
                        Pending Revision
                      </span>

                      <h3 className="mt-3 text-lg font-bold text-slate-900">
                        {current?.title || revision.title}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Submitted {formatDate(revision.createdAt)}
                        {" · "}Product #{revision.productId}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                      <Store size={16} className="text-emerald-700" />

                      <span className="text-sm font-semibold text-slate-700">
                        {revision.seller?.name ||
                          current?.seller?.name ||
                          `Seller #${revision.sellerId}`}
                      </span>
                    </div>
                  </div>

                  {!current ? (
                    <div className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                      Current product information is unavailable. Approval is
                      disabled.
                    </div>
                  ) : (
                    <>
                      {/* Images */}
                      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                        <section className="rounded-xl border border-slate-200 p-4">
                          <div className="mb-3 flex items-center justify-between">
                            <h4 className="text-sm font-bold text-slate-800">
                              Current Product
                            </h4>

                            <span className="text-[10px] font-bold uppercase text-slate-400">
                              Live
                            </span>
                          </div>

                          <ImageGallery
                            images={current.images}
                            fallback={current.imageUrl}
                            title={current.title}
                          />
                        </section>

                        <section className="rounded-xl border border-amber-200 bg-amber-50/30 p-4">
                          <div className="mb-3 flex items-center justify-between">
                            <h4 className="text-sm font-bold text-slate-800">
                              Proposed Changes
                            </h4>

                            <span className="text-[10px] font-bold uppercase text-amber-700">
                              Proposed
                            </span>
                          </div>

                          <ImageGallery
                            images={revision.images}
                            fallback={revision.imageUrl}
                            title={revision.title}
                          />
                        </section>
                      </div>

                      {/* Details */}
                      <section className="mt-5 overflow-hidden rounded-xl border border-slate-100">
                        <div className="grid grid-cols-1 gap-2 border-b bg-slate-50 px-4 py-3 sm:grid-cols-[100px_1fr_1fr] sm:gap-4">
                          <span className="hidden text-[10px] font-bold uppercase text-slate-400 sm:block">
                            Field
                          </span>

                          <span className="text-xs font-bold uppercase text-slate-500">
                            Current
                          </span>

                          <span className="text-xs font-bold uppercase text-amber-700">
                            Proposed
                          </span>
                        </div>

                        <div className="px-4">
                          <DetailRow
                            label="Title"
                            current={current.title}
                            proposed={revision.title}
                          />

                          <DetailRow
                            label="Description"
                            current={current.description}
                            proposed={revision.description}
                          />

                          <DetailRow
                            label="Price"
                            current={formatPrice(current.price)}
                            proposed={formatPrice(revision.price)}
                          />

                          <DetailRow
                            label="Category"
                            current={currentCategory}
                            proposed={proposedCategory}
                          />

                          <DetailRow
                            label="Colors"
                            current={currentColors}
                            proposed={proposedColors}
                          />
                        </div>
                      </section>

                      {/* Stock */}
                      <div className="mt-4 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800">
                        <p className="font-semibold">Stock</p>

                        <p className="mt-1 text-xs">
                          Current: {current.stock} · Revision: {revision.stock}
                          {" · "}Managed separately.
                        </p>
                      </div>
                    </>
                  )}

                  {/* Actions */}
                  <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                    <Link
                      href={`/shop/products/${revision.productId}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                      View product
                      <ArrowRight size={15} />
                    </Link>

                    <div className="grid grid-cols-2 gap-3 sm:flex">
                      <button
                        type="button"
                        disabled={isProcessing || processingId !== null}
                        onClick={() =>
                          setConfirmation({
                            revisionId: revision.id,
                            action: "reject",
                          })
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Reject
                      </button>

                      <button
                        type="button"
                        disabled={
                          !current ||
                          isProcessing ||
                          processingId !== null
                        }
                        onClick={() =>
                          setConfirmation({
                            revisionId: revision.id,
                            action: "approve",
                          })
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                      >
                        {isProcessing ? (
                          <RefreshCw size={16} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={16} />
                        )}
                        Approve
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}