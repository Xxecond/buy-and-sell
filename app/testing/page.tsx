"use client";

import Link from "next/link";
import {
  ArrowLeftSquareIcon,
  CheckCircle,
} from "lucide-react";


export default function Testing() {
<section className="relative flex min-h-screen w-full items-center justify-center bg-white px-6">
      <Link href="/auth/signup" className="absolute left-3 top-5 text-black">
        <ArrowLeftSquareIcon className="h-6 w-6 md:h-8 md:w-8" />
      </Link>

      <div className="absolute top-5 w-full px-8 text-center">
        <h1 className="text-lg font-bold md:text-xl">VERIFY EMAIL</h1>
      </div>

      <div className="w-full max-w-md space-y-6 text-center mt-16">
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 shadow-sm space-y-4">
            <CheckCircle className="mx-auto text-emerald-600" size={48} />
            <p className="text-2xl font-semibold text-emerald-600">
              Email Verified!
            </p>
            <p className="text-sm text-gray-600">
              Your email has been verified successfully.
            </p>
          </div>
      </div>
    </section>
 
}
