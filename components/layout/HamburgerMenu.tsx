"use client";
import {
  X,
  LogOut,
  Store,
  Shield,
  Home,
  Grid2X2,
  Sparkles,
  Info,
  Phone,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/contexts/auth/authContext";
import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";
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
    label: "About",
    href: "/about",
    icon: Info,
  },
  {
    label: "Contact",
    href: "/contact",
    icon: Phone,
  },
];
export default function HamburgerMenu({ isOpen, onClose }: HamburgerMenuProps) {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const isActiveLink = (href: string) => {
    if (href === "/") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative flex h-full w-[82%] max-w-sm flex-col bg-white shadow-2xl sm:w-[360px]">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-5">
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
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
          <div className="mb-3 px-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
              Explore
            </p>
          </div>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              const active = isActiveLink(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={`group flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-emerald-50 text-emerald-700 shadow-sm ring-1 ring-emerald-100"
                      : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                        active
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-50 text-slate-400 group-hover:bg-white group-hover:text-emerald-700"
                      }`}
                    >
                      <Icon size={17} />
                    </span>
                    {link.label}
                  </span>
                  <ChevronRight
                    size={16}
                    className={`transition ${
                      active
                        ? "translate-x-0.5 text-emerald-600"
                        : "text-slate-300 group-hover:translate-x-0.5 group-hover:text-emerald-600"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="max-h-[60vh] shrink-0 overflow-y-auto border-t border-slate-100 bg-slate-50/70 px-4 pt-4 pb-20 [padding-bottom:calc(1.5rem+env(safe-area-inset-bottom))]">
          {user ? (
            <div className="space-y-3">
              {user.role === "SELLER" && (
                <Link
                  href="/dashboard/seller"
                  onClick={onClose}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2 text-sm font-bold transition ${
                    pathname === "/dashboard/seller" ||
                    pathname.startsWith("/dashboard/seller/")
                      ? "border-emerald-200 bg-emerald-600 text-white shadow-sm"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  }`}
                >
                  <Store size={17} />
                  Seller Dashboard
                </Link>
              )}
              {user.role === "ADMIN" && (
                <Link
                  href="/dashboard/admin"
                  onClick={onClose}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2 text-sm font-bold transition ${
                    pathname === "/dashboard/admin" ||
                    pathname.startsWith("/dashboard/admin/")
                      ? "border-purple-200 bg-purple-600 text-white shadow-sm"
                      : "border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100"
                  }`}
                >
                  <Shield size={17} />
                  Admin Panel
                </Link>
              )}
              <Button
                variant="outline"
                type="button"
                onClick={() => {
                  logout();
                  onClose();
                }}
                className="border-red-100 text-sm font-bold text-red-600 transition hover:bg-red-600 hover:text-white"
              >
                <LogOut size={17} />
                Logout
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <Link href="/auth/login" onClick={onClose} className="block">
                <Button variant="outline" className="font-bold text-slate-700">
                  Login
                </Button>
              </Link>
              <Link href="/auth/signup" onClick={onClose} className="block">
                <Button variant="special" className="font-bold shadow-sm">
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
