"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  LayoutDashboard,
  Image as ImageIcon,
  Users,
  UserCheck,
  Store,
  Package,
  Tags,
  ShoppingCart,
  CreditCard,
  Star,
  BarChart3,
  Settings,
  ShieldCheck,
  ChevronRight,
  GitCompareArrows,
} from "lucide-react";

import { useAuth } from "@/contexts/auth/authContext";

const HEADER_HEIGHT = "4rem";

const navItems = [
  {
    label: "Overview",
    href: "/dashboard/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Hero-Section",
    href: "/dashboard/admin/hero-section",
    icon: ImageIcon,
  },
  {
    label: "Categories",
    href: "/dashboard/admin/categories",
    icon: Tags,
  },
  {
    label: "Users",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    label: "Sellers",
    href: "/dashboard/admin/sellers",
    icon: Store,
  },
  {
    label: "Seller Requests",
    href: "/dashboard/admin/seller-requests",
    icon: UserCheck,
  },

  {
    label: "Products",
    href: "/dashboard/admin/products",
    icon: Package,
  },
  {
    label: "Product revisions",
    href: "/dashboard/admin/products/revisions",
    icon: GitCompareArrows,
  },

  {
    label: "Reviews",
    href: "/dashboard/admin/reviews",
    icon: Star,
  },

  {
    label: "Orders",
    href: "/dashboard/admin/orders",
    icon: ShoppingCart,
  },
  {
    label: "Payments",
    href: "/dashboard/admin/payments",
    icon: CreditCard,
  },

  {
    label: "Reports",
    href: "/dashboard/admin/reports",
    icon: BarChart3,
  },
  {
    label: "Settings",
    href: "/dashboard/admin/settings",
    icon: Settings,
  },
];

type AdminLayoutProps = {
  children: React.ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Protect the admin dashboard.
  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/auth/login");
      return;
    }

    if (user.role !== "ADMIN") {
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

  // Overview must match exactly.
  // Other navigation items can also match their nested routes.
  const isActive = (href: string) => {
    if (href === "/dashboard/admin") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Render navigation links for mobile and desktop.
  const renderNavItems = (mobile = false) =>
    navItems.map((item) => {
      const Icon = item.icon;
      const active = isActive(item.href);

      return (
        <Link
          key={item.href}
          href={item.href}
          tabIndex={mobile && !mobileMenuOpen ? -1 : undefined}
          onClick={() => setMobileMenuOpen(false)}
          aria-current={active ? "page" : undefined}
          className={`
            group relative flex min-w-0 items-center gap-3
            overflow-hidden rounded-xl px-4 py-3
            text-sm font-medium transition-all duration-200
            focus-visible:outline-none focus-visible:ring-2
            focus-visible:ring-emerald-400
            focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950
            ${
              active
                ? "bg-emerald-500/15 text-white shadow-sm"
                : "text-slate-400 hover:bg-slate-800/80 hover:text-white"
            }
          `}
        >
          {/* Active indicator */}
          {active && (
            <span className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-emerald-400" />
          )}

          <Icon
            className={`
              h-5 w-5 shrink-0 transition-colors duration-200
              ${
                active
                  ? "text-emerald-400"
                  : "text-slate-500 group-hover:text-emerald-300"
              }
            `}
          />

          <span className="min-w-0 flex-1 break-words">{item.label}</span>

          {active && (
            <ChevronRight size={15} className="shrink-0 text-emerald-400" />
          )}
        </Link>
      );
    });

  // Display a loading screen while authentication is checked.
  if (loading || !user || user.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-500" />

          <p className="text-sm font-medium text-slate-500">
            Loading admin dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Admin Header */}
      <header
        className="
          fixed inset-x-0 z-40 flex h-12
          items-center justify-between
          border-b border-slate-800 bg-slate-950 px-4
          shadow-sm lg:hidden
        "
        style={{ top: HEADER_HEIGHT }}
      >
        <Link
          href="/dashboard/admin"
          className="flex min-w-0 items-center gap-2.5"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15">
            <ShieldCheck size={18} className="text-emerald-400" />
          </div>

          <span className="truncate text-base font-bold tracking-tight text-white">
            Admin Panel
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={
            mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="admin-mobile-navigation"
          className="
            inline-flex h-10 w-10 shrink-0 items-center
            justify-center rounded-xl text-slate-300
            transition hover:bg-slate-800 hover:text-white
            focus:outline-none focus:ring-2 focus:ring-emerald-400
          "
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
          className="fixed inset-x-0 bottom-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          style={{ top: HEADER_HEIGHT }}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        id="admin-mobile-navigation"
        aria-label="Admin navigation"
        aria-hidden={!mobileMenuOpen}
        className={`
          fixed bottom-0 left-0 z-50 flex
          w-72 max-w-[85vw] flex-col
          border-r border-slate-800 bg-slate-950
          shadow-2xl shadow-black/20
          transition-transform duration-300 ease-in-out
          lg:hidden
          ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        style={{ top: HEADER_HEIGHT }}
      >
        {/* Mobile Sidebar Heading */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 px-5">
          <Link
            href="/dashboard/admin"
            tabIndex={!mobileMenuOpen ? -1 : undefined}
            onClick={() => setMobileMenuOpen(false)}
            className="flex min-w-0 items-center gap-3"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15">
              <ShieldCheck size={19} className="text-emerald-400" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">
                Admin Panel
              </p>

              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                Control Center
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            tabIndex={!mobileMenuOpen ? -1 : undefined}
            aria-label="Close navigation menu"
            className="
              inline-flex h-9 w-9 shrink-0 items-center
              justify-center rounded-lg text-slate-400
              transition hover:bg-slate-800 hover:text-white
              focus:outline-none focus:ring-2 focus:ring-emerald-400
            "
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mobile Navigation Links */}
        <nav
          className="min-h-0 flex-1 space-y-1 overflow-x-hidden overflow-y-auto p-4"
          aria-label="Mobile admin navigation"
        >
          <p className="mb-3 px-4 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Main Menu
          </p>

          {renderNavItems(true)}
        </nav>

        {/* Mobile Administrator Profile */}
        <div className="shrink-0 border-t border-slate-800 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-900 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-sm font-bold text-emerald-400">
              {user.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {user.name || "Administrator"}
              </p>

              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Administrator
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Desktop Sidebar */}
      <aside
        className="
          fixed inset-y-0 left-0 z-30 hidden
          w-64 flex-col border-r border-slate-800
          bg-slate-950 lg:flex
        "
      >
        {/* Desktop Sidebar Heading */}
        <div className="flex h-16 shrink-0 items-center border-b border-slate-800 px-5">
          <Link
            href="/dashboard/admin"
            className="flex min-w-0 items-center gap-3"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15">
              <ShieldCheck size={21} className="text-emerald-400" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-base font-black tracking-tight text-white">
                Admin Panel
              </p>

              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                Control Center
              </p>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <nav
          className="flex-1 space-y-1 overflow-x-hidden overflow-y-auto p-4"
          aria-label="Desktop admin navigation"
        >
          <p className="mb-3 px-4 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Main Menu
          </p>

          {renderNavItems()}
        </nav>

        {/* Desktop Administrator Profile */}
        <div className="shrink-0 border-t border-slate-800 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-900 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-sm font-bold text-emerald-400">
              {user.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {user.name || "Administrator"}
              </p>

              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Administrator
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Dashboard Content */}
      <main className="min-h-screen pt-28 lg:ml-64 lg:pt-0">
        <div className="min-w-0 p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
