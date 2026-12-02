"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  CheckCircle2,
  XCircle,
  Package,
  Clock3,
  Store,
  Boxes,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import {
  getPendingProducts,
  updateProductStatus,
  type AdminProduct,
  type ProductStatus,
} from "@/features/product/services/adminProd";

import HeaderCard from "@/components/cards/AdminHeroCard";
import Modal from "@/components/ui/Modal";

import { getImageUrl } from "@/lib/imageUrl";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [error, setError] = useState("");

  const [decision, setDecision] = useState<{
    productId: number;
    status: Exclude<ProductStatus, "PENDING">;
  } | null>(null);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPendingProducts();

      setProducts(data);
    } catch (err) {
      console.error("Failed to load products:", err);
      setError("Unable to load pending products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  const handleDecision = async () => {
    if (!decision || processing) return;

    try {
      setProcessing(true);
      setError("");

      await updateProductStatus(decision.productId, decision.status);

      setProducts((current) =>
        current.filter((product) => product.id !== decision.productId),
      );

      setDecision(null);
    } catch (err) {
      console.error("Failed to update product:", err);

      setError(
        `Unable to ${
          decision.status === "APPROVED" ? "approve" : "reject"
        } product. Please try again.`,
      );

      setDecision(null);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-full">
      <HeaderCard
        icon={ShieldCheck}
        title="Product Approvals"
        description="Review and manage pending product submissions."
        rightContent={
          <div className="hidden rounded-xl border border-white/10 bg-white/5 px-4 py-3 sm:block">
            <p className="text-xs text-slate-400">Pending Products</p>

            <p className="mt-1 text-xl font-bold text-white">
              {products.length}
            </p>
          </div>
        }
      />

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center justify-between rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <p>{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <XCircle size={18} />
          </button>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex animate-pulse gap-4 rounded-2xl bg-white p-5"
            >
              <div className="h-32 w-32 shrink-0 rounded-xl bg-slate-100" />

              <div className="flex-1 space-y-3">
                <div className="h-4 w-1/3 rounded bg-slate-100" />
                <div className="h-5 w-1/2 rounded bg-slate-100" />
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-4 w-2/3 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        /* Empty State */
        <section className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm">
          {error ? (
            <>
              <RefreshCw size={30} className="mx-auto text-slate-400" />

              <h2 className="mt-4 font-bold text-slate-900">
                Unable to retrieve products
              </h2>

              <button
                type="button"
                onClick={() => void loadProducts()}
                className="mt-4 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Try again
              </button>
            </>
          ) : (
            <>
              <CheckCircle2 size={36} className="mx-auto text-emerald-600" />

              <h2 className="mt-4 text-lg font-bold text-slate-900">
                All caught up!
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                No products awaiting approval.
              </p>
            </>
          )}
        </section>
      ) : (
        /* Products */
        <div className="grid grid-cols-1 gap-7">
          <div className="flex items-center  justify-between">
            <h2 className="font-bold text-slate-900">Pending Submissions</h2>

            <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
              {products.length} Pending
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

          {products.map((product) => (
            <article
              key={product.id}
              className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
            >
              <div className="flex flex-col gap-4 p-4 sm:p-5">
                {/* Image */}
                <Link
                  href={`/shop/products/${product.id}`}
                  className="relative aspect-square w-full shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50"
                >
                  {product.imageUrl ? (
                    <Image
                      src={getImageUrl(product.imageUrl)}
                      alt={product.title}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <Package
                      size={28}
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-400"
                    />
                  )}
                </Link>

                {/* Information */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">
                      <Clock3 size={12} />
                      Pending
                    </span>

                    {product.category?.name && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">
                        {product.category.name}
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900">
                      {product.title}
                    </h3>

                    <p className="text-lg font-black text-slate-900">
                      GH₵
                      {Number(product.price).toLocaleString("en-GH", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-500">
                    {product.description}
                  </p>

                  {/* Details */}
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-xs text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <Boxes size={15} className="text-emerald-700" />
                      {product.stock} in stock
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Store size={15} className="text-emerald-700" />
                      {product.seller?.name || "Unknown seller"}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Package size={15} className="text-emerald-700" />#
                      {product.id}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 border-t border-slate-100 p-4">
                <button
                  type="button"
                  disabled={processing}
                  onClick={() =>
                    setDecision({
                      productId: product.id,
                      status: "REJECTED",
                    })
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <XCircle size={17} />
                  Reject
                </button>

                <button
                  type="button"
                  disabled={processing}
                  onClick={() =>
                    setDecision({
                      productId: product.id,
                      status: "APPROVED",
                    })
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                >
                  <CheckCircle2 size={17} />
                  Approve
                </button>
              </div>
            </article>
          ))}
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {decision && (
        <Modal
          message={
            decision.status === "APPROVED"
              ? "Approve this product?"
              : "Reject this product?"
          }
          singleButton={false}
          action={true}
          open
          onCancel={() => {
            if (!processing) setDecision(null);
          }}
          onConfirm={() => void handleDecision()}
        />
      )}
    </div>
  );
}
