"use client";
import Image from "next/image";
import { Instagram, Facebook, Youtube, Twitter } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400">
      <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/assets/logo.JPG"
                alt="Shoply"
                width={42}
                height={42}
                className="rounded-lg object-cover"
              />

              <span className="text-xl font-bold text-emerald-500">Shoply</span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-6">
              Your marketplace for clothing, shoes, accessories and everyday
              style.
            </p>

            <div className="mt-5 flex gap-3">
              {[Facebook, Instagram, Twitter, Youtube].map((Icon, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Social media ${index + 1}`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 transition hover:bg-emerald-700 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-white">Marketplace</h3>

            <div className="space-y-3 text-sm">
              <Link href="/shop/products" className="block hover:text-white">
                All Products
              </Link>

              <Link href="/categories" className="block hover:text-white">
                Categories
              </Link>

              <Link href="/shop/cart" className="block hover:text-white">
                Cart
              </Link>

              <Link href="/shop/orders" className="block hover:text-white">
                My Orders
              </Link>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-white">Customer Care</h3>

            <div className="space-y-3 text-sm">
              <Link href="/shipping" className="block hover:text-white">
                Shipping Information
              </Link>

              <Link href="/returns" className="block hover:text-white">
                Returns
              </Link>

              <Link href="/privacy" className="block hover:text-white">
                Privacy Policy
              </Link>

              <Link href="/terms" className="block hover:text-white">
                Terms & Conditions
              </Link>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-white">Contact</h3>

            <div className="space-y-3 text-sm">
              <p>📞 +233 531 467 213</p>
              <p>✉️ support@shoply.com</p>
              <p>📍 Accra, Ghana</p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs">
          © {new Date().getFullYear()} Shoply. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
