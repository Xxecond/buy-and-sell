"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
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
  ShoppingBag,
  Headphones,
  Package,
  CreditCard,
  Store,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitContactMessage } from "@/features/contact/services/contact";

const contactInfo = [
  {
    icon: Mail,
    title: "Email Us",
    value: "support@shoply.com",
    description: "Send us an email anytime.",
    href: "mailto:support@shoply.com",
  },
  {
    icon: Phone,
    title: "Call Us",
    value: "+233 531 467 213",
    description: "Mon–Fri, 9am–6pm GMT",
    href: "tel:+233531467213",
  },
  {
    icon: MapPin,
    title: "Visit Us",
    value: "MacCarthy Hill, 10th avenue",
    description: "Accra, Ghana",
    href: "#",
  },
];

const supportTopics = [
  {
    icon: Package,
    title: "Order & Delivery",
    description: "Track orders and resolve delivery issues.",
  },
  {
    icon: CreditCard,
    title: "Payments & Refunds",
    description: "Get help with payments and refunds.",
  },
  {
    icon: ShoppingBag,
    title: "Product Questions",
    description: "Ask about products before purchasing.",
  },
  {
    icon: Store,
    title: "Seller Support",
    description: "Get assistance with selling on Shoply.",
  },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await submitContactMessage(formData);
      setSubmitted(true);
      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to send your message right now.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
    setSubmitted(false);
    setError("");
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800">
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl" />
        </div>
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-100 backdrop-blur-sm">
              <MessageCircle size={16} />
              We&apos;re here to help
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Let&apos;s Talk
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-emerald-50/80 sm:text-lg sm:leading-8">
              Have a question about an order, need help finding something, or
              want to learn more about Shoply? We&apos;d love to hear from you.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm text-emerald-50/90">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2">
                <Clock3 size={16} />
                Friendly support
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2">
                <ShieldCheck size={16} />
                Here for your peace of mind
              </span>
            </div>
          </div>
        </div>
      </section>
      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
          {/* Left Column */}
          <div className="space-y-8">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
                <Headphones size={17} />
                Contact information
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                We&apos;re only a message away.
              </h2>
              <p className="mt-3 leading-7 text-gray-600">
                Choose the contact method that works best for you. Our team is
                ready to help with your Shoply experience.
              </p>
            </div>
            {/* Contact Cards */}
            <div className="space-y-4">
              {contactInfo.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.title}
                    href={item.href}
                    className="group flex items-start gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md sm:p-6"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-100">
                      <Icon size={22} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {item.title}
                      </h3>
                      <p className="mt-1 break-words font-medium text-emerald-700">
                        {item.value}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-gray-500">
                        {item.description}
                      </p>
                    </div>
                    <ArrowRight
                      size={18}
                      className="mt-1 shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-emerald-600"
                    />
                  </a>
                );
              })}
            </div>
            {/* Support Topics */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5">
                <h3 className="text-lg font-bold text-gray-900">
                  What can we help you with?
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  We can assist with a range of shopping-related questions.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {supportTopics.map((topic) => {
                  const Icon = topic.icon;
                  return (
                    <div
                      key={topic.title}
                      className="rounded-xl border border-gray-100 bg-gray-50 p-4 transition hover:border-emerald-100 hover:bg-emerald-50/50"
                    >
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-sm">
                        <Icon size={20} />
                      </div>
                      <h4 className="text-sm font-semibold text-gray-900">
                        {topic.title}
                      </h4>
                      <p className="mt-1 text-sm leading-6 text-gray-500">
                        {topic.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          {/* Right Column: Contact Form */}
          <div className="h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
            {!submitted ? (
              <>
                <div className="mb-8">
                  <div className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
                    <Send size={16} />
                    Send us a message
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                    How can we help?
                  </h2>
                  <p className="mt-3 leading-7 text-gray-600">
                    Fill out the form below and tell us what you need help with.
                  </p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="name"
                        className="mb-2 block text-sm font-medium text-gray-700"
                      >
                        Full name
                      </label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        autoComplete="off"
                        required
                        value={formData.name}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            name: event.target.value,
                          })
                        }
                        placeholder="Your full name"
                        className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="email"
                        className="mb-2 block text-sm font-medium text-gray-700"
                      >
                        Email address
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={formData.email}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            email: event.target.value,
                          })
                        }
                        placeholder="andrewsampadu9@gmail.com"
                        className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="subject"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Subject
                    </label>
                    <input
                      id="subject"
                      name="subject"
                      type="text"
                      required
                      value={formData.subject}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          subject: event.target.value,
                        })
                      }
                      placeholder="What is your message about?"
                      className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="message"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={6}
                      value={formData.message}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          message: event.target.value,
                        })
                      }
                      placeholder="Tell us how we can help..."
                      className="block w-full rounded-lg border border-gray-200 p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  {error ? (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                      {error}
                    </div>
                  ) : null}
                  <Button
                    variant="special"
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Sending..." : "Send Message"}
                    <ArrowRight
                      size={18}
                      className="transition group-hover:translate-x-1"
                    />
                  </Button>
                  <p className="text-center text-xs leading-5 text-gray-500">
                    Please provide accurate contact details so we can get back
                    to you.
                  </p>
                </form>
              </>
            ) : (
              <div className="flex min-h-[500px] flex-col items-center justify-center py-12 text-center">
                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
                  <CheckCircle2 size={42} className="text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                  Message received!
                </h2>
                <p className="mt-4 max-w-md leading-7 text-gray-600">
                  Thank you for reaching out to Shoply. Your message has been
                  sent to our customer support team.
                </p>
                <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800"
                  >
                    Send Another Message
                    <ArrowRight size={17} />
                  </button>
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3 font-semibold text-gray-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    Back to Home
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      {/* Bottom Trust Section */}
      <section className="border-t border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-3">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  Your Trust Matters
                </h3>
                <p className="mt-1 text-sm leading-6 text-gray-500">
                  We aim to make every interaction with Shoply helpful and
                  reliable.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <MessageCircle size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Helpful Support</h3>
                <p className="mt-1 text-sm leading-6 text-gray-500">
                  We want to help you find answers to your shopping questions.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <RotateCcw size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  We&apos;re Listening
                </h3>
                <p className="mt-1 text-sm leading-6 text-gray-500">
                  Your questions and feedback help us improve your experience.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
