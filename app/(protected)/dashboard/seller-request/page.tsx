"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth/authContext";
import {
  getSellerRequest,
  type SellerRequest,
} from "@/features/seller/services/seller";
import { SellerStatusView } from "@/features/seller/components/SellerStatusView";
import { SellerApplicationForm } from "@/features/seller/components/SellerApplicationForm";

export default function SellerRequest() {
  const { user } = useAuth();
  const [request, setRequest] = useState<SellerRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadRequest = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await getSellerRequest();
      setRequest(data);
    } catch {
      setLoadError("Could not load your seller status. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequest();
  }, []);

  const showBackLink = user?.role !== "SELLER";

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        {showBackLink && (
          <Link
            href="/dashboard"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-700"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>
        )}

        {user?.role === "SELLER" ? (
          <SellerStatusView
            isActiveSeller
            request={null}
            onReapply={() => setRequest(null)}
          />
        ) : loading ? (
          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="space-y-4">
              <div className="h-14 w-14 animate-pulse rounded-2xl bg-slate-100" />
              <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-4 w-80 max-w-full animate-pulse rounded bg-slate-100" />
              <div className="grid grid-cols-3 gap-3 pt-4">
                <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
                <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
                <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
              </div>
            </div>
          </div>
        ) : loadError ? (
          <div className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-medium text-red-700">{loadError}</p>
            <Button
              type="button"
              onClick={loadRequest}
              className="mt-4 bg-emerald-700 hover:bg-emerald-800"
            >
              Retry
            </Button>
          </div>
        ) : request ? (
          <SellerStatusView
            request={request}
            onReapply={() => setRequest(null)}
          />
        ) : (
          <SellerApplicationForm onSuccess={(created) => setRequest(created)} />
        )}
      </div>
    </main>
  );
}
