"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth/authContext";

export default function PromoSection() {
  const { user } = useAuth();
  const seller = user?.role === "SELLER";  
  const admin = user?.role === "ADMIN";  

  const promos = [
    {
      eyebrow: "DISCOVER",
      title: "New styles are waiting.",
      text: "Explore the latest products added by our sellers.",
      href: "/shop/products",
      className: "bg-emerald-700 text-white",
    },
    {
      eyebrow: "SHOP SMART",
      title: "Find what fits you.",
      text: "Browse products by category and discover something new.",
      href: "/categories",
      className: "bg-slate-900 text-white",
    },
    {
      eyebrow: "SELL ON SHOPLY",
      title: "Have something to sell?",
      text: "Join the marketplace and start showcasing your products.",
      href: "/dashboard/seller-request",
      className: "border border-slate-200 bg-white text-slate-900",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <div className="grid gap-4">
        {promos.map((promo, index) => {
          const isLast = index === promos.length - 1;
          if (isLast && (!user || seller)){
            return null
        }
        if(admin){
          return null
        }
          return (
          <Link
            key={promo.title}
            href={promo.href}
            className={`group rounded-2xl p-6 transition hover:-translate-y-1 hover:shadow-lg ${promo.className}`}
          >
            <p className="text-[11px] font-bold tracking-[0.15em] opacity-60">
              {promo.eyebrow}
            </p>

            <h3 className="mt-2 text-xl font-bold">{promo.title}</h3>

            <p className="mt-2 text-sm leading-6 opacity-70">{promo.text}</p>

            <div className="mt-5 flex items-center gap-2 text-sm font-semibold">
              Explore
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </div>
          </Link>
        )})}
      </div>
    </section>
  );
}
