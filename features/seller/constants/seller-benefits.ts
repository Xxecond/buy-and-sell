import { Store, Package, CircleDollarSign, type LucideIcon } from "lucide-react";

export interface SellerBenefit {
  icon: LucideIcon;
  title: string;
  description: string;
}

export const SELLER_BENEFITS: SellerBenefit[] = [
  {
    icon: Store,
    title: "Your storefront",
    description: "Build your presence",
  },
  {
    icon: Package,
    title: "Manage products",
    description: "List and manage items",
  },
  {
    icon: CircleDollarSign,
    title: "Track earnings",
    description: "Monitor your sales",
  },
];
