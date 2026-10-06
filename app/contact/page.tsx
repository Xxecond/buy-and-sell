"use client";

import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";

const contactInfo = [
  {
    icon: Mail,
    label: "Email us",
    value: "support@shoply.com",
    description: "Best for general questions",
    href: "mailto:support@shoply.com",
  },
  {
    icon: Phone,
    label: "Call us",
    value: "+234 800 000 0000",
    description: "Mon–Fri, 9am–6pm WAT",
    href: "tel:+2348000000000",
  },
  {
    icon: MapPin,
    label: "Visit us",
    value: "123 Commerce Street",
    description: "Lagos, Nigeria",
    href: "#",
  },
];

const supportTopics = [
  "Order & delivery",
  "Payment & refunds",
  "Product questions",
  "Seller support",
];

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const resetForm = () => {
    setSubmitted(false);
    setForm({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  return (
    <main className="min-h-screen bg-slate-50">
      {/* =========================================================
          HERO
      ========================================================= */}
      <section className="relative overflow-hidden bg-slate-950">
        <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2">
              <MessageCircle className="h-4 w-4 text-emerald-400" />

              <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-300">
                Customer support
              </span>
            </div>

            <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.05]">
              We&apos;re here to
              <span className="block text-emerald-400">help you.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
              Have a question about an order, payment, product, or your seller
              account? Send us a message and our team will get back to you.
            </p>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Friendly support
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Fast responses
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Secure communication
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          MAIN CONTACT AREA
      ========================================================= */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.4fr] lg:gap-8">
          {/* =====================================================
              LEFT PANEL
          ===================================================== */}
          <div className="space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Get in touch
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Let&apos;s talk.
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Choose the option that works best for you. We&apos;re happy to
                help with anything related to Shoply.
              </p>
            </div>

            {/* Contact cards */}
            <div className="space-y-3">
              {contactInfo.map(
                ({ icon: Icon, label, value, description, href }) => (
                  <a
                    key={label}
                    href={href}
                    className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-100 hover:shadow-md sm:p-5"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 transition group-hover:bg-emerald-100">
                      <Icon className="h-5 w-5 text-emerald-700" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        {label}
                      </p>

                      <p className="mt-1 truncate text-sm font-bold text-slate-800">
                        {value}
                      </p>

                      <p className="mt-0.5 text-xs text-slate-400">
                        {description}
                      </p>
                    </div>

                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600" />
                  </a>
                ),
              )}
            </div>

            {/* Support card */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 to-teal-700 p-6 text-white shadow-lg shadow-emerald-900/10 sm:p-7">
              <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

              <div className="relative">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/10">
                  <MessageCircle className="h-5 w-5" />
                </div>

                <h3 className="mt-5 text-xl font-black">
                  Need help right now?
                </h3>

                <p className="mt-2 text-sm leading-6 text-emerald-50">
                  Start a conversation with our support team and get assistance
                  with your Shoply experience.
                </p>

                <button
                  type="button"
                  className="mt-5 inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50"
                >
                  Start a conversation
                  <ArrowRight className="ml-2 h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Hours */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                  <Clock3 className="h-5 w-5 text-slate-600" />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Support hours
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Monday – Friday, 9:00am – 6:00pm WAT
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    Messages sent outside these hours will be answered on the
                    next business day.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* =====================================================
              FORM
          ===================================================== */}
          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
            {submitted ? (
              <div className="flex min-h-[620px] flex-col items-center justify-center px-6 py-12 text-center sm:px-12">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
                  <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                </div>

                <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                  Message received
                </p>

                <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Thanks for reaching out!
                </h2>

                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
                  Your message has been received. Our support team will review
                  it and get back to you within 24 hours.
                </p>

                <div className="mt-7 flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-5 py-4 text-left">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  </div>

                  <p className="text-xs leading-5 text-slate-500">
                    Your information is handled securely and only used to
                    respond to your request.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={resetForm}
                  className="mt-7 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <div className="p-6 sm:p-8 lg:p-10">
                <div className="mb-8">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                    Send us a message
                  </p>

                  <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900">
                    How can we help?
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Fill out the form below and we&apos;ll get back to you as
                    soon as possible.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Name + Email */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="name"
                        className="mb-2 block text-sm font-bold text-slate-700"
                      >
                        Full name
                      </label>

                      <input
                        id="name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            name: e.target.value,
                          })
                        }
                        placeholder="Your full name"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="mb-2 block text-sm font-bold text-slate-700"
                      >
                        Email address
                      </label>

                      <input
                        id="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            email: e.target.value,
                          })
                        }
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                      />
                    </div>
                  </div>

                  {/* Topic */}
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                      What can we help with?
                    </label>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {supportTopics.map((topic) => (
                        <button
                          key={topic}
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              subject: topic,
                            })
                          }
                          className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                            form.subject === topic
                              ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                              : "border-slate-200 bg-white text-slate-500 hover:border-emerald-200 hover:text-emerald-700"
                          }`}
                        >
                          {topic}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Subject */}
                  <div>
                    <label
                      htmlFor="subject"
                      className="mb-2 block text-sm font-bold text-slate-700"
                    >
                      Subject
                    </label>

                    <input
                      id="subject"
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          subject: e.target.value,
                        })
                      }
                      placeholder="Briefly describe what you need help with"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label
                        htmlFor="message"
                        className="block text-sm font-bold text-slate-700"
                      >
                        Message
                      </label>

                      <span className="text-xs text-slate-400">
                        Be as detailed as possible
                      </span>
                    </div>

                    <textarea
                      id="message"
                      required
                      rows={7}
                      value={form.message}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          message: e.target.value,
                        })
                      }
                      placeholder="Tell us what happened and how we can help..."
                      className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    />
                  </div>

                  {/* Submit */}
                  <div className="border-t border-slate-100 pt-5">
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-bold text-white shadow-sm shadow-emerald-700/10 transition hover:bg-emerald-800 hover:shadow-md"
                    >
                      <Send className="mr-2 h-4 w-4" />
                      Send Message
                    </button>

                    <p className="mt-3 text-center text-xs text-slate-400">
                      We&apos;ll typically respond within 24 hours.
                    </p>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================
          BOTTOM TRUST SECTION
      ========================================================= */}
      <section className="border-t border-slate-100 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                <ShieldCheck className="h-5 w-5 text-emerald-700" />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Your information is safe
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  We take your privacy and security seriously.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                <Clock3 className="h-5 w-5 text-emerald-700" />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">Quick responses</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Our team aims to respond within 24 hours.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                <MessageCircle className="h-5 w-5 text-emerald-700" />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">Real human support</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Get help from people who understand Shoply.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
