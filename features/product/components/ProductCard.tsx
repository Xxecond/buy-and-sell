
"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Product } from "@/features/product/types";
import { getImageUrl } from "@/lib/imageUrl";

type ProductCardProps = {
  product: Product;
};

const ProductCard = ({ product }: ProductCardProps) => {
  const primaryImage = product.images?.find((item) => item.isPrimary);

  const image =
    primaryImage?.processedUrl ||
    primaryImage?.url ||
    product.imageUrl;

  const imageUrl = getImageUrl(image);
  const price = Number(product.price);

  return (
    <Link
      href={`/shop/product/${product.id}`}
      className="group block overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-100 hover:shadow-lg"
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
            unoptimized={imageUrl.startsWith("blob:")}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-400">
            <ShoppingBag size={42} strokeWidth={1.5} />
          </div>
        )}

        {/* Category */}
        {product.category?.name && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur">
            {product.category.name}
          </span>
        )}

        {/* Out of stock */}
        {product.stock <= 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/35">
            <span className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-800">
              Out of stock
            </span>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="p-4">
        <h3 className="line-clamp-2 min-h-[40px] text-sm font-semibold leading-5 text-slate-800 transition group-hover:text-emerald-600">
          {product.title}
        </h3>

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-lg font-bold text-slate-900">
            GH₵ {price.toLocaleString("en-GH")}
          </p>

          {product.stock > 0 && (
            <span className="text-[11px] text-slate-400">
              {product.stock} left
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
