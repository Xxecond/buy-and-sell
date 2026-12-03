import { PackagePlus } from "lucide-react";
import SellerHeroCard from "@/components/cards/sellerHeroCard";
import { CreateProductForm } from "@/features/product/components/CreateProductForm";

export default function CreateProductPage() {
  return (
    <main className="min-h-screen bg-slate-50 pb-12">
      <div className="mx-auto max-w-7xl">
        <SellerHeroCard
          eyebrow="Seller Center"
          title="Add Product"
          description="Create a new product listing."
          icon={PackagePlus}
        />

        <CreateProductForm />
      </div>
    </main>
  );
}
