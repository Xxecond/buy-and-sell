"use client";

import { Package, ShieldCheck, Truck } from "lucide-react";
import { useAuth } from "@/contexts/auth/authContext";

export default function Benefits() {
  const {user} =useAuth();
  const admin = user?.role === "ADMIN";
  const benefits = [
    {
      icon: Truck,
      title: "Reliable delivery",
      description: "Get your order delivered to your preferred location.",
    },
    {
      icon: ShieldCheck,
      title: "Secure shopping",
      description: "Your account and shopping experience are protected.",
    },
    {
      icon: Package,
      title: "Quality products",
      description: "Discover products from sellers across the marketplace.",
    },
  ];
if(!admin){
  return (
    <section className="mx-auto max-w-7xl border-y border-slate-100 ">
      <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-slate-100 px-5 py-8 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-8">
        {benefits.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="flex items-center gap-4 px-4 py-5 first:pt-0 last:pb-0 sm:py-2"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
              <Icon className="h-5 w-5 text-emerald-700" />
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-800">{title}</h3>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
}
