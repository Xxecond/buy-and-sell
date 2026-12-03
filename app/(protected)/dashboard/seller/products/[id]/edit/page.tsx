"use client";

import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Info, Loader2, Package } from "lucide-react";

import { Button } from "@/components/ui";
import SellerHeroCard from "@/components/cards/sellerHeroCard";
import { useEditProduct } from "@/features/product/hooks/useEditProduct";
import {
  EditProductForm,
  type EditableProduct,
} from "@/features/product/components/EditProductForm";

function PageMessage({
  message,
  onBack,
}: {
  message: string;
  onBack: () => void;
}) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 bg-slate-50">
      <Info className="h-9 w-9 text-slate-400" />
      <p className="font-medium text-slate-700">{message}</p>
      <Button onClick={onBack} variant="special">
        Back to products
      </Button>
    </div>
  );
}

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const productId = Number(params.id);

  const { productQuery } = useEditProduct(productId);
  const product = productQuery.data as EditableProduct | undefined;

  if (!Number.isInteger(productId) || productId <= 0) {
    return (
      <PageMessage
        message="Invalid product."
        onBack={() => router.push("/dashboard/seller/products")}
      />
    );
  }

  if (productQuery.isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
      </div>
    );
  }

  if (productQuery.isError || !product) {
    return (
      <PageMessage
        message="Unable to load this product."
        onBack={() => router.push("/dashboard/seller/products")}
      />
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <button
          type="button"
          onClick={() => router.back()}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft size={17} />
          Back to products
        </button>

        <div className="mb-6">
          <SellerHeroCard
            eyebrow="Seller Center"
            title="Edit Product"
            description="Update your product listing."
            icon={Package}
          />
        </div>

        <EditProductForm key={product.id} product={product} />
      </div>
    </main>
  );
}
