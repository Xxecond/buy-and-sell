"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  Heart,
  HeadphonesIcon,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Users,
} from "lucide-react";

const stats = [
  {
    value: "Growing",
    label: "Marketplace Community",
    icon: Users,
  },
  {
    value: "100+",
    label: "Products & Listings",
    icon: ShoppingBag,
  },
  {
    value: "Local",
    label: "Seller-Focused Marketplace",
    icon: Globe,
  },
  {
    value: "Built",
    label: "With Buyers in Mind",
    icon: Star,
  },
];

const values = [
  {
    icon: ShieldCheck,
    number: "01",
    title: "Built on Trust",
    description:
      "We are building a marketplace where buyers can shop with confidence and sellers can showcase their products in a reliable environment.",
  },
  {
    icon: Truck,
    number: "02",
    title: "Simple Shopping",
    description:
      "From discovering products to placing an order, Shoply is designed to make the shopping experience clear, convenient, and easy to understand.",
  },
  {
    icon: HeadphonesIcon,
    number: "03",
    title: "People First",
    description:
      "We believe technology should serve people. Every part of Shoply is designed around making the experience better for both buyers and sellers.",
  },
  {
    icon: Heart,
    number: "04",
    title: "Made for Everyone",
    description:
      "Whether you're looking for something new or building your own business, Shoply gives people a simple place to buy and sell online.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      {/* =========================================================
          HERO
      ========================================================= */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-teal-50" />

        <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-emerald-200/30 blur-3xl" />
        <div className="absolute -right-32 top-0 h-96 w-96 rounded-full bg-teal-200/30 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8 lg:pb-28 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            {/* Hero Copy */}
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-4 py-2 shadow-sm backdrop-blur">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500" />

                <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                  About Shoply
                </span>
              </div>

              <h1 className="max-w-3xl text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl lg:leading-[1.05]">
                A simpler way to
                <span className="block text-emerald-700">
                  buy and sell online.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                Shoply is a marketplace built to bring buyers and sellers
                together through a simple, convenient, and trustworthy shopping
                experience.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/shop/products"
                  className="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-700/15 transition hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-xl"
                >
                  Explore Products
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>

                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  Talk to Us
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-500">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Buyer focused
                </div>

                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Seller friendly
                </div>

                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Simple shopping
                </div>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="relative mx-auto w-full max-w-lg lg:ml-auto">
              <div className="absolute -inset-5 rounded-[2.5rem] bg-emerald-200/30 blur-2xl" />

              <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white p-3 shadow-2xl shadow-slate-900/10">
                <div className="relative overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-emerald-50 to-teal-50">
                  <Image
                    src="/assets/logo.JPG"
                    alt="Shoply marketplace"
                    width={700}
                    height={520}
                    priority
                    className="h-[360px] w-full object-cover sm:h-[420px]"
                  />

                  <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/60 bg-white/90 p-4 shadow-lg backdrop-blur sm:inset-x-6 sm:bottom-6 sm:p-5">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                          The Shoply idea
                        </p>

                        <p className="mt-1 text-sm font-bold text-slate-900 sm:text-base">
                          Making buying and selling easier
                        </p>
                      </div>

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100">
                        <Users className="h-5 w-5 text-emerald-700" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating card */}
              <div className="absolute -bottom-5 -left-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:-left-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
                    <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                  </div>

                  <div>
                    <p className="text-sm font-black text-slate-900">
                      Customer first
                    </p>

                    <p className="text-xs text-slate-400">
                      Always at the center
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          STATS
      ========================================================= */}
      <section className="relative z-10 mx-auto -mt-6 max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-xl shadow-slate-900/5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(({ value, label, icon: Icon }, index) => (
            <div
              key={label}
              className={`flex items-center gap-4 p-5 sm:p-6 ${
                index < stats.length - 1
                  ? "border-b border-slate-100 lg:border-b-0 lg:border-r"
                  : ""
              } ${
                index === 1 ? "sm:border-r sm:border-slate-100 lg:border-r" : ""
              }`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                <Icon className="h-5 w-5 text-emerald-700" />
              </div>

              <div>
                <p className="text-xl font-black tracking-tight text-slate-900">
                  {value}
                </p>

                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================
          STORY
      ========================================================= */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          {/* Visual */}
          <div className="relative order-2 lg:order-1">
            <div className="absolute -bottom-5 -left-5 h-32 w-32 rounded-3xl bg-emerald-100/70" />

            <div className="relative overflow-hidden rounded-[2rem] bg-slate-900 p-2 shadow-xl">
              <div className="overflow-hidden rounded-[1.5rem]">
                <Image
                  src="/assets/logo.JPG"
                  alt="Shoply marketplace"
                  width={700}
                  height={700}
                  className="h-[420px] w-full object-cover sm:h-[500px]"
                />
              </div>
            </div>

            <div className="absolute -right-3 top-8 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:-right-6">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Our focus
              </p>

              <p className="mt-1 text-2xl font-black text-slate-900">People</p>
            </div>
          </div>

          {/* Copy */}
          <div className="order-1 lg:order-2">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              Why Shoply?
            </p>

            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
              More than a store.
              <span className="block text-slate-400">
                A marketplace built for people.
              </span>
            </h2>

            <div className="mt-7 space-y-5 text-sm leading-7 text-slate-600 sm:text-base">
              <p>
                We believe buying something online should not feel complicated.
                Customers deserve a shopping experience that is clear,
                convenient, and easy to navigate.
              </p>

              <p>
                Sellers also need a place where they can showcase their
                products, connect with potential customers, and grow their
                businesses without unnecessary complexity.
              </p>

              <p>
                Shoply brings both sides together in one marketplace, giving
                buyers a simple way to discover products while giving sellers
                the tools to reach their customers.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                  <ShoppingBag className="h-5 w-5 text-emerald-700" />
                </div>

                <p className="mt-4 font-bold text-slate-900">Better shopping</p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Discover products through a simple and convenient experience.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                  <Users className="h-5 w-5 text-emerald-700" />
                </div>

                <p className="mt-4 font-bold text-slate-900">
                  Better opportunities
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Helping sellers reach customers and build their businesses.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          VALUES
      ========================================================= */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              What drives us
            </p>

            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              The principles behind Shoply.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
              Every part of the marketplace is shaped by a few simple principles
              that keep us focused on what matters.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {values.map(({ icon: Icon, number, title, description }) => (
              <div
                key={title}
                className="group rounded-3xl border border-slate-100 bg-slate-50 p-6 transition duration-300 hover:-translate-y-1 hover:border-emerald-100 hover:bg-white hover:shadow-xl hover:shadow-slate-900/5 sm:p-8"
              >
                <div className="flex items-start justify-between gap-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 transition group-hover:bg-emerald-700">
                    <Icon className="h-6 w-6 text-emerald-700 transition group-hover:text-white" />
                  </div>

                  <span className="text-sm font-black text-slate-300">
                    {number}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-black text-slate-900">
                  {title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          MISSION
      ========================================================= */}
      <section className="bg-slate-950">
        <div className="relative mx-auto max-w-7xl overflow-hidden px-5 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />

          <div className="relative mx-auto max-w-4xl text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 ring-1 ring-emerald-500/20">
              <Heart className="h-6 w-6 text-emerald-400" />
            </div>

            <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
              Our mission
            </p>

            <h2 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
              Making commerce more accessible,
              <span className="block text-emerald-400">
                one connection at a time.
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-3xl text-sm leading-7 text-slate-400 sm:text-lg sm:leading-8">
              We want to create a marketplace where people can discover great
              products, shop with confidence, and create meaningful
              opportunities through selling online.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          SHOPLY EXPERIENCE
      ========================================================= */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50">
              <ShoppingBag className="h-6 w-6 text-emerald-700" />
            </div>

            <h3 className="mt-6 text-xl font-black text-slate-900">Discover</h3>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Browse products across different categories and discover items
              that fit what you're looking for.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50">
              <ShieldCheck className="h-6 w-6 text-emerald-700" />
            </div>

            <h3 className="mt-6 text-xl font-black text-slate-900">
              Shop confidently
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Make informed purchasing decisions with product information,
              seller details, reviews, and order tracking.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50">
              <Users className="h-6 w-6 text-emerald-700" />
            </div>

            <h3 className="mt-6 text-xl font-black text-slate-900">
              Sell & grow
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Sellers can showcase their products, manage their listings, and
              connect with customers through Shoply.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          CTA
      ========================================================= */}
      <section className="px-5 pb-12 sm:px-6 sm:pb-16 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-700 to-teal-700 px-6 py-14 shadow-xl shadow-emerald-900/10 sm:px-10 sm:py-16 lg:px-16">
          <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

          <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-100">
                Your next find is waiting
              </p>

              <h2 className="mt-3 max-w-2xl text-3xl font-black tracking-tight text-white sm:text-4xl">
                Ready to discover something you&apos;ll love?
              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-emerald-50 sm:text-base">
                Explore products from sellers on Shoply and experience a simpler
                way to shop online.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                href="/shop/products"
                className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-emerald-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-50"
              >
                Start Shopping
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>

              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
