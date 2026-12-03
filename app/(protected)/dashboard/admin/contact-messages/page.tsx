"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Mail, MessageSquareText, Search, Clock3 } from "lucide-react";

import HeaderCard from "@/components/cards/AdminHeroCard";
import { getContactMessages } from "@/features/contact/services/contact";
import { queryKeys } from "@/lib/react-query/queryKeys";
import { Input } from "@/components/ui/input";

const formatDate = (value: string) =>
  new Date(value).toLocaleString("en-GH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function AdminContactMessagesPage() {
  const [query, setQuery] = useState("");

  const {
    data = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: queryKeys.contact.list,
    queryFn: getContactMessages,
    staleTime: 1000 * 60 * 2,
  });

  const filteredMessages = useMemo(() => {
    const text = query.trim().toLowerCase();

    if (!text) return data;

    return data.filter((message) => {
      const haystack = [
        message.name,
        message.email,
        message.subject,
        message.message,
        message.status,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(text);
    });
  }, [data, query]);

  return (
    <main className="min-h-full">
      <HeaderCard
        icon={MessageSquareText}
        title="Contact Messages"
        description="Review customer questions and support requests sent through the public contact form."
      />

      {error ? (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Unable to load contact messages.
        </div>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              Inbox
            </p>
            <h2 className="mt-2 text-xl font-black text-slate-900">
              Customer conversations
            </h2>
          </div>

          <label className="relative block w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email, subject..."
              className="pl-9"
            />
          </label>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-24 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredMessages.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
                No contact messages have been received yet.
              </div>
            ) : (
              filteredMessages.map((message) => (
                <article
                  key={message.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-slate-900">
                          {message.name}
                        </h3>
                        <span className="rounded-full border border-emerald-100 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                          {message.status}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-4 w-4 text-slate-400" />
                          {message.email}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 className="h-4 w-4 text-slate-400" />
                          {formatDate(message.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                      Subject
                    </p>
                    <p className="mt-2 font-semibold text-slate-900">
                      {message.subject}
                    </p>
                    <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
                      {message.message}
                    </p>
                  </div>
                </article>
              ))
            )}
          </div>
        )}
      </section>
    </main>
  );
}
