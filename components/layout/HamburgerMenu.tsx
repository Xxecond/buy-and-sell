"use client";

import {
  X,
  LogOut,
  User,
  Store,
  Shield,
  Home,
  Grid2X2,
  Sparkles,
  Tag,
  Info,
  Phone,
  Ruler,
  CircleHelp,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

import { useAuth } from "@/contexts/auth/authContext";
import { Button } from "@/components/ui/button";

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const links = [
  {
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    label: "Categories",
    href: "/categories",
    icon: Grid2X2,
  },
  {
    label: "New Arrivals",
    href: "/new-arrivals",
    icon: Sparkles,
  },
  {
    label: "Sale",
    href: "/sale",
    icon: Tag,
  },
  {
    label: "About",
    href: "/about",
    icon: Info,
  },
  {
    label: "Contact",
    href: "/contact",
    icon: Phone,
  },
  {
    label: "Size Guide",
    href: "/size-guide",
    icon: Ruler,
  },
  {
    label: "Help",
    href: "/help",
    icon: CircleHelp,
  },
];

export default function HamburgerMenu({ isOpen, onClose }: HamburgerMenuProps) {
  const { user, logout } = useAuth();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside className="relative flex h-full w-[82%] max-w-sm flex-col bg-white shadow-2xl sm:w-[360px]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-2.5"
          >
            <Image
              src="/assets/logo.JPG"
              alt="Shoply Logo"
              width={38}
              height={38}
              className="rounded-xl object-cover shadow-sm"
            />

            <div>
              <p className="text-base font-black tracking-tight text-emerald-700">
                Shoply
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Marketplace
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-5">
          <div className="mb-3 px-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
              Explore
            </p>
          </div>

          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  className="group flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-slate-400 transition group-hover:bg-white group-hover:text-emerald-700">
                      <Icon size={17} />
                    </span>

                    {link.label}
                  </span>

                  <ChevronRight
                    size={16}
                    className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald-600"
                  />
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom section */}
        <div className="border-t border-slate-100 bg-slate-50/70 p-4">
          {user ? (
            <div className="space-y-3">
              {/* User information */}
              <div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <User size={19} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Signed in
                  </p>
                  <p className="truncate text-sm font-bold text-slate-800">
                    {user.name || "Welcome back"}
                  </p>
                </div>
              </div>

              {/* Buyer */}
              {user.role === "Buyer" && (
                <Link
                  href="/dashboard"
                  onClick={onClose}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <User size={17} />
                  My Account
                </Link>
              )}

              {/* Seller */}
              {user.role === "SELLER" && (
                <Link
                  href="/dashboard/seller"
                  onClick={onClose}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <Store size={17} />
                  Seller Dashboard
                </Link>
              )}

              {/* Admin */}
              {user.role === "ADMIN" && (
                <Link
                  href="/dashboard/admin"
                  onClick={onClose}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-purple-200 bg-purple-50 py-3 text-sm font-bold text-purple-700 transition hover:bg-purple-100"
                >
                  <Shield size={17} />
                  Admin Panel
                </Link>
              )}

              {/* Logout */}
              <button
                type="button"
                onClick={() => {
                  logout();
                  onClose();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-100 bg-white py-3 text-sm font-bold text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="mb-1">
                <p className="text-center text-xs font-semibold text-slate-400">
                  Have an account?
                </p>
              </div>

              <Link href="/auth/login" onClick={onClose} className="block">
                <Button
                  variant="outline"
                  className="h-12 w-full rounded-xl border-slate-200 font-bold text-slate-700 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  Login
                </Button>
              </Link>

              <Link href="/auth/signup" onClick={onClose} className="block">
                <Button
                  variant="special"
                  className="h-12 w-full rounded-xl font-bold shadow-sm"
                >
                  Create Account
                </Button>
              </Link>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
