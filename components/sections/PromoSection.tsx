"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth/authContext";
import Image from "next/image";
import { Button } from "../ui";
export default function PromoSection() {
  const { user } = useAuth();
  const seller = user?.role === "SELLER";
  const admin = user?.role === "ADMIN";
  const promos = [
    {
      eyebrow: "WEEKEND DEAL",
      title: "50% OFF",
      text: "on selected items",
      href: "/shop/products",
      className: "bg-emerald-900 text-white",
      image: "/assets/shirtt.png",
      gradient: "from-emerald-900 via-emerald-900/80 to-transparent",
    },
    {
      eyebrow: "DISCOVER",
      title: "Find New Styles ",
      href: "/categories",
      className: "bg-slate-900 text-white",
      image: "/assets/bagg.png",
      gradient: "from-slate-900 via-slate-900/80 to-transparent",
    },
    {
      eyebrow: "START SELLING",
      title: "Become A Seller",
      text: "",
      href: "/dashboard/seller-request",
      className: "bg-white text-gray-900 ",
      image: "/assets/seller.png",
      gradient:
        "from-white text-white via-gray-200/90 to-transparent text-white",
    },
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <div className="grid gap-4">
        {promos.map((promo, index) => {
          const isLast = index === promos.length - 1;
          if (isLast && (!user || seller)) return null;
          if (admin) return null;
          return (
            <Link
              key={promo.title}
              href={promo.href}
              className={`group relative isolate min-h-[210px] overflow-hidden rounded-2xl px-6 flex flex-col justify-center transition hover:-translate-y-1 hover:shadow-lg sm:min-h-[230px] ${promo.className}`}
            >
              <Image
                src={promo.image}
                alt=""
                fill
                sizes="(max-width: 768px) 50vw, 35vw"
                className="translate-x-10 object-contain object-right p-3 transition duration-500 group-hover:scale-105 sm:p-4"
              />
              <div
                className={`absolute inset-0 z-0 bg-gradient-to-r ${promo.gradient}`}
              />
              <div className="flex flex-col gap-2 relative z-10 w-[50%] max-w-[45%] sm:max-w-[55%]">
                <p className="text-[11px] font-bold tracking-[0.15em] opacity-60">
                  {promo.eyebrow}
                </p>
                <h3 className="mt-2 text-xl font-bold sm:text-2xl">
                  {promo.title}
                </h3>
                <p className="mt-2 text-sm leading-6 opacity-70">
                  {promo.text}
                </p>
                <div className="mt-5 flex items-center gap-2 text-sm font-semibold">
                  {isLast ? (
                    <Button variant="special" className="w-full max-w-[120px]">
                      apply now
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      className="w-full max-w-[120px]"
                    >
                      shop now
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </Button>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
