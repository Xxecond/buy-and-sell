"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Plus,
  ShoppingCart,
  BarChart3,
  Star,
  Settings,
  Menu,
  X,
  ChevronRight,
  Store,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/contexts/auth/authContext";
const HEADER_HEIGHT = "4rem";
const sellerNavigation = [
  {
    label: "Overview",
    href: "/dashboard/seller",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "My Products",
    href: "/dashboard/seller/products",
    icon: Package,
    exact: true,
  },
  {
    label: "Add Product",
    href: "/dashboard/seller/products/new",
    icon: Plus,
    exact: true,
  },
  {
    label: "Orders",
    href: "/dashboard/seller/orders",
    icon: ShoppingCart,
    exact: false,
  },
  {
    label: "Sales",
    href: "/dashboard/seller/sales",
    icon: BarChart3,
    exact: false,
  },
  {
    label: "Reviews",
    href: "/dashboard/seller/reviews",
    icon: Star,
    exact: false,
  },
  {
    label: "Settings",
    href: "/dashboard/seller/settings",
    icon: Settings,
    exact: false,
  },
];
export default function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, loading, logout } = useAuth();
  // Protect the seller dashboard.
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/auth/login");
      return;
    }
    if (user.role !== "SELLER") {
      router.replace("/dashboard");
    }
  }, [user, loading, router]);
  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);
  // Handle Escape and prevent background scrolling.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);
  const isActive = (item: (typeof sellerNavigation)[number]) => {
    if (item.exact) {
      return pathname === item.href;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };
  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/auth/login");
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };
  if (loading || !user || user.role !== "SELLER") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
          <p className="text-sm text-slate-500">
            Loading your seller dashboard...
          </p>
        </div>
      </div>
    );
  }
  const userName = user.name || user.email?.split("@")[0] || "Seller";
  const userInitial = userName.charAt(0).toUpperCase();
  // Render the seller navigation links.
  const renderNavItems = (mobile = false) =>
    sellerNavigation.map((item) => {
      const Icon = item.icon;
      const active = isActive(item);
      return (
        <Link
          key={item.href}
          href={item.href}
          tabIndex={mobile && !mobileMenuOpen ? -1 : undefined}
          onClick={() => setMobileMenuOpen(false)}
          aria-current={active ? "page" : undefined}
          className={`group flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
            active
              ? "bg-emerald-50 text-emerald-800 shadow-sm ring-1 ring-emerald-100"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          <Icon
            className={`h-[19px] w-[19px] shrink-0 transition-colors ${
              active
                ? "text-emerald-700"
                : "text-slate-400 group-hover:text-emerald-700"
            }`}
          />
          <span className="min-w-0 flex-1 break-words">{item.label}</span>
          {active && (
            <ChevronRight className="h-4 w-4 shrink-0 text-emerald-600" />
          )}
        </Link>
      );
    });
  // Shared sidebar content for desktop and mobile.
  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => (
    <div className="flex h-full min-h-0 flex-col bg-white">
      {/* Sidebar Heading */}
      <div className="flex h-16 shrink-0 items-center border-b border-slate-100 px-5">
        <Link
          href="/dashboard/seller"
          tabIndex={mobile && !mobileMenuOpen ? -1 : undefined}
          onClick={() => setMobileMenuOpen(false)}
          className="group flex min-w-0 items-center gap-3"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 shadow-sm shadow-emerald-200">
            <Store className="h-6 w-6 text-white" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-base font-bold tracking-tight text-slate-900">
              Seller Center
            </p>
            <p className="mt-0.5 truncate text-xs text-slate-500">
              Manage your store
            </p>
          </div>
        </Link>
      </div>
      {/* Navigation Links */}
      <nav
        aria-label={mobile ? "Mobile seller navigation" : "Seller navigation"}
        className="min-h-0 flex-1 space-y-1.5 overflow-x-hidden overflow-y-auto px-4 py-6"
      >
        <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
          Workspace
        </p>
        {renderNavItems(mobile)}
      </nav>
      {/* Seller Profile */}
      <div className="max-h-[60vh] lg:max-h-[10vh] shrink-0 overflow-hidden border-t border-slate-100 bg-slate-50/70 px-4 pt-4 pb-20 [padding-bottom:calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-teal-50 py-2 px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-100 text-sm font-bold text-emerald-800">
              {user.avatar ? (
                <Image
                  src={user.avatar}
                  alt={userName}
                  width={44}
                  height={44}
                  className="h-full w-full object-cover"
                />
              ) : (
                userInitial
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {userName}
              </p>
              <p className="mt-0.5 text-xs text-emerald-700">Seller account</p>
            </div>
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-100"
              aria-label="Account active"
            />
          </div>
        </div>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Seller Header */}
      <header
        className="
          fixed inset-x-0 z-40 flex h-12
          items-center justify-between
          border-b border-slate-200 bg-white/95 px-4
          backdrop-blur-md lg:hidden
        "
        style={{ top: HEADER_HEIGHT }}
      >
        <Link
          href="/dashboard/seller"
          className="flex min-w-0 items-center gap-3"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600">
            <Store className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">
              Seller Center
            </p>
            <p className="truncate text-[11px] text-slate-500">
              Manage your store
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={
            mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="seller-mobile-navigation"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </header>
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-x-0 bottom-0 z-40 bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
          style={{ top: HEADER_HEIGHT }}
        />
      )}
      {/* Mobile Sidebar */}
      <aside
        id="seller-mobile-navigation"
        aria-label="Seller navigation"
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen}
        className={`
          fixed bottom-0 left-0 z-50 flex
          w-72 max-w-[85vw] flex-col
          border-r border-slate-200 bg-white
          shadow-2xl shadow-black/20
          transition-transform duration-300 ease-in-out
          lg:hidden
          ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        style={{ top: HEADER_HEIGHT }}
      >
        <SidebarContent mobile />
      </aside>
      {/* Desktop Sidebar */}
      <aside
        className="
          fixed inset-y-0 left-0 z-30 hidden
          w-64 flex-col border-r border-slate-200
          lg:flex
        "
      >
        <SidebarContent />
      </aside>
      {/* Main Dashboard Content */}
      <main className="min-h-screen min-w-0 pt-28 lg:ml-64 lg:pt-0">
        <div className="min-w-0 p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
