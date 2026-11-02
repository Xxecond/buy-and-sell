"use client";

import { useAuth } from "@/contexts/auth/authContext";

import { Star } from "lucide-react";
export default function Reviews() {
  const { user } = useAuth();
  const admin = user?.role === "ADMIN";

  const reviews = [
    {
      name: "Adunni K.",
      text: "Amazing quality clothing. The fit was perfect and delivery was fast.",
    },
    {
      name: "Chidi O.",
      text: "Love the style and quality. The shopping experience was really smooth.",
    },
    {
      name: "Fatima A.",
      text: "Great products and affordable prices. I'll definitely shop again.",
    },
    {
      name: "Tunde B.",
      text: "The product exceeded my expectations. Very happy with my purchase.",
    },
  ];

  if (!admin) {
    return (
      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Customer feedback
          </p>

          <h2 className="mt-1 text-2xl font-bold text-slate-900">
            What shoppers are saying
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {reviews.map((review) => (
            <div
              key={review.name}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                  />
                ))}
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-500">
                &quot;{review.text}&quot;
              </p>

              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                  {review.name[0]}
                </div>

                <p className="text-sm font-semibold text-slate-800">
                  {review.name}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }
}
