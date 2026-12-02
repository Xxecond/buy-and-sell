"use client"

import { useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "../ui";
import { useAuth } from "@/contexts/auth/authContext";
import { Input } from "../ui/input";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const {user} = useAuth();
  const admin =user?.role === "ADMIN";

if(!admin){
  return (
    <section className="mx-auto max-w-7xl px-5 pb-12 lg:px-8">
      <div className="overflow-hidden rounded-3xl bg-emerald-700 px-6 py-8 sm:px-10 lg:flex lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 sm:flex">
            <Mail className="h-6 w-6 text-white" />
          </div>

          <div>
            <p className="text-xl font-bold text-white">Stay in the loop</p>

            <p className="mt-1 text-sm text-emerald-100">
              Get updates about new products and special offers.
            </p>
          </div>
        </div>

        <div className="mt-5 flex gap-2 lg:mt-0">
          <Input
            type="email"
            placeholder="Your email address"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="min-w-0  flex-1 rounded-xl max-[430px]:placeholder:text-sm border-0 bg-white px-4 max-[430px]:px-2 py-1 text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-white/50 sm:w-64"
          />

          <Button
            type="button"
            className="rounded-xl bg-slate-950 px-5 text-white hover:bg-slate-900"
          >
            Subscribe
          </Button>
        </div>
      </div>
    </section>
  );
}
}
