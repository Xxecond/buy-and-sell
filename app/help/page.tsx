"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Package,
  CreditCard,
  Truck,
  RefreshCw,
  Shield,
  MessageCircle,
  ChevronRight,
  ArrowRight,
  HelpCircle,
  Clock3,
  CheckCircle2,
  Sparkles,
  X,
} from "lucide-react";
const categories = [
  {
    icon: Package,
    label: "Orders",
    desc: "Track, cancel or manage your orders",
    href: "/help/orders",
  },
  {
    icon: Truck,
    label: "Shipping & Delivery",
    desc: "Delivery times, tracking and fees",
    href: "/help/shipping",
  },
  {
    icon: RefreshCw,
    label: "Returns & Refunds",
    desc: "Returns, refunds and exchange information",
    href: "/help/returns",
  },
  {
    icon: CreditCard,
    label: "Payments",
    desc: "Payment methods, billing and invoices",
    href: "/help/payments",
  },
  {
    icon: Shield,
    label: "Account & Security",
    desc: "Login, passwords and account settings",
    href: "/help/account",
  },
  {
    icon: MessageCircle,
    label: "Contact Support",
    desc: "Get help from our support team",
    href: "/contact",
  },
];
const faqs = [
  {
    q: "How do I track my order?",
    a: "Go to My Orders in your dashboard. Each order has a tracking number you can use to follow your delivery.",
  },
  {
    q: "What is your return policy?",
    a: "We accept returns within 30 days of delivery. Items must be unused and in their original packaging. You can initiate a return from your Orders page.",
  },
  {
    q: "How long does delivery take?",
    a: "Standard delivery takes 3–7 business days. Express delivery may be available for eligible locations.",
  },
  {
    q: "Can I change or cancel my order?",
    a: "You can cancel or modify your order within 1 hour of placing it. After that, your order may already be processing.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept debit and credit cards, bank transfers and mobile money. Payments are processed securely.",
  },
  {
    q: "How do I become a seller?",
    a: "You can apply to become a seller from your account. Our team will review your application before approving your seller access.",
  },
];
const popularTopics = [
  {
    title: "Track an order",
    desc: "See where your recent purchase is",
    href: "/orders",
    icon: Truck,
  },
  {
    title: "Manage your account",
    desc: "Update your profile and settings",
    href: "/profile",
    icon: Shield,
  },
  {
    title: "View your wishlist",
    desc: "Find products you've saved",
    href: "/account/wishlist",
    icon: Sparkles,
  },
];
export default function HelpPage() {
  const [search, setSearch] = useState("");
  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return categories;
    return categories.filter(
      (category) =>
        category.label.toLowerCase().includes(query) ||
        category.desc.toLowerCase().includes(query),
    );
  }, [search]);
  const filteredFaqs = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return faqs;
    return faqs.filter(
      (faq) =>
        faq.q.toLowerCase().includes(query) ||
        faq.a.toLowerCase().includes(query),
    );
  }, [search]);
  const filteredTopics = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return popularTopics;
    return popularTopics.filter(
      (topic) =>
        topic.title.toLowerCase().includes(query) ||
        topic.desc.toLowerCase().includes(query),
    );
  }, [search]);
  const hasResults =
    filteredCategories.length > 0 ||
    filteredFaqs.length > 0 ||
    filteredTopics.length > 0;
  return (
    <div className="min-h-screen bg-gray-50">
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800">
        {/* Decorative background */}
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-teal-300/10 blur-3xl" />
        <div className="absolute right-[15%] top-1/2 hidden h-24 w-24 rounded-full border border-white/10 lg:block" />
        <div className="absolute left-[10%] top-10 hidden h-12 w-12 rounded-full border border-white/10 lg:block" />
        <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            {/* Eyebrow */}
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3.5 py-1.5 backdrop-blur-sm">
              <HelpCircle size={14} className="text-emerald-300" />
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                Shoply Help Center
              </span>
            </div>
            {/* Heading */}
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              How can we <span className="text-emerald-300">help?</span>
            </h1>
            {/* Description */}
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-emerald-100/90 sm:text-lg">
              Find answers, explore helpful resources, and get the support you
              need for your Shoply shopping experience.
            </p>
            {/* Search */}
            <div className="mx-auto mt-8 max-w-2xl">
              <div className="relative">
                <Search
                  size={20}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search orders, payments, delivery..."
                  aria-label="Search help topics and frequently asked questions"
                  className="h-14 w-full rounded-2xl border border-white/10 bg-white py-3 pl-12 pr-12 text-sm text-gray-900 shadow-xl outline-none transition placeholder:text-gray-400 focus:border-emerald-300 focus:ring-4 focus:ring-emerald-300/20"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-emerald-700"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
              <p className="mt-3 text-xs text-emerald-100/70">
                Popular searches: orders, shipping, refunds, payments
              </p>
            </div>
            {/* Statistics */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-emerald-200">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                {categories.length} help categories
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-emerald-300" />
                {faqs.length} frequently asked questions
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-12 lg:py-10">
        {/* SEARCH RESULTS */}
        {search.trim() && (
          <div className="mb-8 flex flex-col gap-2 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-emerald-900">
              {hasResults ? (
                <>
                  Found{" "}
                  <span className="font-semibold">
                    {filteredCategories.length +
                      filteredFaqs.length +
                      filteredTopics.length}
                  </span>{" "}
                  matching help resources for{" "}
                  <span className="font-semibold">"{search.trim()}"</span>.
                </>
              ) : (
                <>
                  No help resources found for{" "}
                  <span className="font-semibold">"{search.trim()}"</span>.
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => setSearch("")}
              className="self-start text-sm font-semibold text-emerald-700 transition hover:text-emerald-900 sm:self-auto"
            >
              Clear search
            </button>
          </div>
        )}
        {/* POPULAR TOPICS */}
        {filteredTopics.length > 0 && (
          <section className="mb-12">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Quick Help
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Popular things to do
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                Get quick access to the things you need most.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {filteredTopics.map(({ title, desc, href, icon: Icon }) => (
                <Link
                  key={title}
                  href={href}
                  className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-100">
                    <Icon size={21} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900">{title}</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      {desc}
                    </p>
                  </div>
                  <ArrowRight
                    size={17}
                    className="shrink-0 text-gray-300 transition group-hover:translate-x-1 group-hover:text-emerald-700"
                  />
                </Link>
              ))}
            </div>
          </section>
        )}
        {/* HELP CATEGORIES */}
        {filteredCategories.length > 0 && (
          <section className="mb-12">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Browse Help
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                What do you need help with?
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
                Choose a topic to find information about your Shoply account,
                purchases, payments, and deliveries.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCategories.map(({ icon: Icon, label, desc, href }) => (
                <Link
                  key={label}
                  href={href}
                  className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg sm:p-6"
                >
                  <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-emerald-50 opacity-0 transition group-hover:opacity-100" />
                  <div className="relative">
                    <div className="mb-5 flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-100">
                        <Icon size={21} />
                      </div>
                      <ChevronRight
                        size={18}
                        className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-emerald-700"
                      />
                    </div>
                    <h3 className="text-base font-semibold text-gray-900">
                      {label}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-gray-500">
                      {desc}
                    </p>
                    <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      Explore help
                      <ArrowRight size={13} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
        {/* NO SEARCH RESULTS */}
        {!hasResults && (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
              <Search size={24} className="text-emerald-700" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-gray-900">
              No matching help resources
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Try a different search term or contact our support team for
              assistance.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setSearch("")}
                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Clear search
              </button>
              <Link
                href="/contact"
                className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Contact Support
              </Link>
            </div>
          </div>
        )}
        {/* FAQ */}
        {filteredFaqs.length > 0 && (
          <section className="mb-12">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Common Questions
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                  Frequently asked questions
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
                  Find answers to common questions about shopping on Shoply.
                </p>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-900"
              >
                Ask our team
                <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              {filteredFaqs.map(({ q, a }, index) => (
                <article
                  key={q}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-300 hover:shadow-md sm:p-6"
                >
                  <div className="flex gap-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xs font-bold text-emerald-700">
                      {String(index + 1).padStart(2, "0")}
                    </div>
                    <div>
                      <h3 className="font-semibold leading-6 text-gray-900">
                        {q}
                      </h3>
                      <p className="mt-3 text-sm leading-6 text-gray-500">
                        {a}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
        {/* SUPPORT CTA */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 shadow-sm sm:rounded-3xl">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-teal-300/10 blur-3xl" />
          <div className="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center lg:p-12">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3.5 py-1.5 backdrop-blur-sm">
                <Sparkles size={14} className="text-emerald-300" />
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                  We're here to help
                </span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Can't find what you're looking for?
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-100/90 sm:text-base">
                Get in touch with our support team for help with orders,
                payments, deliveries, or your account.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-emerald-100/80">
                <span className="flex items-center gap-2">
                  <Clock3 size={14} />
                  Support when you need it
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={14} />
                  Friendly assistance
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
              >
                Contact Support
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/auth/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Sign In
              </Link>
            </div>
          </div>
        </section>
        {/* TRUST STRIP */}
        <section className="mt-8 flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:gap-6">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Shield size={15} className="text-emerald-700" />
            Secure account support
          </div>
          <div className="hidden h-1 w-1 rounded-full bg-gray-300 sm:block" />
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <MessageCircle size={15} className="text-emerald-700" />
            Helpful customer support
          </div>
          <div className="hidden h-1 w-1 rounded-full bg-gray-300 sm:block" />
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <CheckCircle2 size={15} className="text-emerald-700" />
            Here to help you shop confidently
          </div>
        </section>
      </main>
    </div>
  );
}
