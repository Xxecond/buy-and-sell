"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Globe,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";

const values = [
  {
    icon: ShieldCheck,
    title: "Trust",
    description:
      "A reliable marketplace where buyers can shop with confidence.",
  },
  {
    icon: ShoppingBag,
    title: "Simplicity",
    description: "An easy way to discover products and place orders.",
  },
  {
    icon: Users,
    title: "Opportunity",
    description:
      "A platform that helps sellers showcase products and reach customers.",
  },
  {
    icon: Heart,
    title: "People First",
    description: "A shopping experience designed around buyers and sellers.",
  },
];

const steps = [
  {
    icon: ShoppingBag,
    title: "Discover",
    description: "Explore products across different categories.",
  },
  {
    icon: ShieldCheck,
    title: "Shop confidently",
    description:
      "Review product details, seller information and customer reviews.",
  },
  {
    icon: Truck,
    title: "Get your order",
    description: "Place orders and follow their progress.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="bg-emerald-950">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
          <div>
            <p className="text-sm font-semibold text-emerald-300">
              ABOUT SHOPLY
            </p>

            <h1 className="mt-4 max-w-xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
              A simpler way to buy and sell online.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-7 text-emerald-100/80">
              Shoply brings buyers and sellers together in one convenient
              marketplace to discover products and grow businesses.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/shop/products">
                <Button variant="secondary">
                  Explore Products
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>

              <Link href="/contact">
                <Button variant="secOutline" className="text-white">
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <Image
              src="/assets/logo.JPG"
              alt="Shoply marketplace"
              width={700}
              height={520}
              priority
              className="h-72 w-full rounded-2xl object-cover sm:h-96"
            />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: Users, label: "Marketplace community", value: "Growing" },
            {
              icon: ShoppingBag,
              label: "Products and listings",
              value: "100+",
            },
            { icon: Globe, label: "Marketplace", value: "Local" },
            { icon: Heart, label: "Our priority", value: "People" },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <Icon size={20} className="text-emerald-700" />

              <p className="mt-3 text-lg font-bold text-slate-900">{value}</p>

              <p className="mt-1 text-xs text-slate-500">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold text-emerald-700">
              WHY SHOPLY?
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
              More than a store. A marketplace for everyone.
            </h2>

            <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base">
              Buying online should be simple. Buyers need an easy way to
              discover products, while sellers need a platform to showcase their
              products and reach customers.
            </p>

            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              Shoply brings both sides together, making buying and selling more
              accessible.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {values.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <Icon size={22} className="text-emerald-700" />

                <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-emerald-700">
              THE SHOPLY EXPERIENCE
            </p>

            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              Shopping made simpler.
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Everything you need to discover, shop and sell in one place.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, description }, index) => (
              <div
                key={title}
                className="rounded-xl border border-slate-200 p-6"
              >
                <div className="flex items-center justify-between">
                  <Icon size={24} className="text-emerald-700" />

                  <span className="text-sm font-semibold text-slate-300">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="mt-5 font-semibold text-slate-900">{title}</h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="bg-emerald-950">
        <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <Heart size={28} className="mx-auto text-emerald-300" />

          <p className="mt-4 text-sm font-semibold text-emerald-300">
            OUR MISSION
          </p>

          <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
            Making buying and selling more accessible.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-emerald-100/80">
            We want to create a marketplace where people can discover products,
            shop with confidence and grow their businesses.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-xl bg-emerald-700 p-7 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Ready to explore Shoply?
            </h2>

            <p className="mt-2 text-sm text-emerald-100">
              Discover products and find something you love.
            </p>
          </div>

          <Link href="/shop/products">
            <Button variant="secondary">
              Start Shopping
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
