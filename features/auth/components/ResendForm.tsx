"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import Spinner from "../../../components/ui/Spinner";
import { useAuth } from "@/contexts/auth/authContext";
import { Polling } from "@/features/auth/hooks/pollingSession";
import { Mail, MessageSquare, TriangleAlert } from "lucide-react";

export default function ResendForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { loading, resendEmail } = useAuth();
  const { startPolling, polling } = Polling();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setMessage("");

    try {
      const response = await resendEmail(email);
      setMessage(response.message);
      const poll = startPolling(response.data.verificationCheckId);
      console.error("polling", poll);
    } catch (err: unknown) {
      setError(typeof err === "string" ? err : "Failed to send resendForm");
    }
  };

  return (
    <div className="w-5/6 flex flex-col space-y-5">
      <form onSubmit={handleSubmit} className="flex flex-col space-y-5">
        <p className="text-sm text-gray-600 text-center">
          Enter your email to receive a verificatin link.
        </p>

        <label htmlFor="email" className="m-0">
          Email
        </label>

        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="andrewsampadu9@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value.toLowerCase())}
          className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
          required
          disabled={polling}
        />

        {error && (
          <div className="flex items-center gap-3 bg-red-50 border border-emerald-200 rounded-xl p-2">
            <TriangleAlert className="text-red-600 shrink-0" size={20} />
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {polling && (
          <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
            <Mail className="text-emerald-600 shrink-0" size={20} />
            <div>
              <p className="text-emerald-600 text-xs mt-0.5">{message}</p>
            </div>
          </div>
        )}

        {!polling && message && (
          <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
            <MessageSquare className="text-emerald-600 shrink-0" size={20} />
            <p className="text-green-600 text-sm text-center">{message}</p>
          </div>
        )}

        <Button variant="special" disabled={loading || polling}>
          {loading ? (
            "Sending..."
          ) : polling ? (
            <>
              Waiting for verification...
              <Spinner size="sm" color="text-green" />
            </>
          ) : (
            "Send email"
          )}
        </Button>
      </form>
    </div>
  );
}
