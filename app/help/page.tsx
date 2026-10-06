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
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950">
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-teal-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-14 sm:py-16 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300">
              <HelpCircle size={14} />
              Help Center
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              How can we <span className="text-emerald-400">help?</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
              Find quick answers, learn how Shoply works, or get in touch with
              our support team whenever you need us.
            </p>

            {/* Search */}
            <div className="mx-auto mt-8 max-w-2xl">
              <div className="relative">
                <Search
                  size={20}
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  placeholder="Search for help..."
                  className="h-14 w-full rounded-2xl border border-white/10 bg-white px-5 pl-14 text-sm text-slate-900 shadow-2xl outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/20"
                />

                <button
                  type="button"
                  className="absolute right-2 top-2 hidden h-10 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition hover:bg-emerald-600 sm:block"
                >
                  Search
                </button>
              </div>

              <p className="mt-3 text-xs text-slate-400">
                Popular: orders, shipping, refunds, payments
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main */}
      <div className="mx-auto max-w-7xl px-5 py-10 sm:py-12 lg:px-8 lg:py-16">
        {/* Popular topics */}
        <section className="mb-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                Quick Help
              </p>

              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Popular things to do
              </h2>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {popularTopics.map(({ title, desc, href, icon: Icon }) => (
              <Link
                key={title}
                href={href}
                className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-100">
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-slate-900">{title}</h3>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {desc}
                  </p>
                </div>

                <ArrowRight
                  size={17}
                  className="shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600"
                />
              </Link>
            ))}
          </div>
        </section>

        {/* Categories */}
        <section className="mb-16">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
              Browse Help
            </p>

            <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  What do you need help with?
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  Choose a topic below to find information and answers related
                  to your Shoply account.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map(({ icon: Icon, label, desc, href }) => (
              <Link
                key={label}
                href={href}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
              >
                <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-emerald-50 opacity-0 transition group-hover:opacity-100" />

                <div className="relative">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-100">
                      <Icon size={21} />
                    </div>

                    <ChevronRight
                      size={18}
                      className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600"
                    />
                  </div>

                  <h3 className="text-base font-bold text-slate-900">
                    {label}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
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

        {/* FAQ */}
        <section className="mb-16">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                Common Questions
              </p>

              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Frequently asked questions
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Quick answers to some of the questions our customers ask most
                often.
              </p>
            </div>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
            >
              Ask our team
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {faqs.map(({ q, a }, index) => (
              <div
                key={q}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="flex gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-xs font-bold text-emerald-700">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div>
                    <h3 className="font-semibold leading-6 text-slate-900">
                      {q}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-slate-500">{a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Support CTA */}
        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 to-teal-700 shadow-lg">
          <div className="relative p-7 sm:p-10 lg:p-12">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10" />
            <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-white/5" />

            <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="max-w-2xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-50">
                  <MessageCircle size={14} />
                  Need more help?
                </div>

                <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Can't find what you're looking for?
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-50/80">
                  Our support team is here to help with orders, payments,
                  deliveries, account questions and more.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-emerald-50/80">
                  <span className="inline-flex items-center gap-2">
                    <Clock3 size={14} />
                    Mon–Fri, 9am–6pm WAT
                  </span>

                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 size={14} />
                    Friendly support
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
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Trust strip */}
        <section className="mt-8 flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:gap-6">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Shield size={15} className="text-emerald-600" />
            Secure account support
          </div>

          <div className="hidden h-1 w-1 rounded-full bg-slate-300 sm:block" />

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <MessageCircle size={15} className="text-emerald-600" />
            Helpful human support
          </div>

          <div className="hidden h-1 w-1 rounded-full bg-slate-300 sm:block" />

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <CheckCircle2 size={15} className="text-emerald-600" />
            We're here when you need us
          </div>
        </section>
      </div>
    </main>
  );
}
