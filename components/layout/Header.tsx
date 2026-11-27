"use client";

import {
  ShoppingCart,
  Menu,
  User,
  Package,
  Store,
  LogOut,
  Shield,
  Search,
  Heart,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/auth/authContext";
import { useState, useEffect, useRef } from "react";
import NotificationBell from "@/features/notification/components/NotificationBell";
import { useWishlist } from "@/contexts/wishlist/wishlistContext";

interface HeaderProps {
  onSearchClick: () => void;
  onMenuClick: () => void;
  cartCount?: number;
}

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Categories", href: "/categories" },
  { label: "New Arrivals", href: "/new-arrivals" },
  { label: "About", href: "/about" },
];

export default function Header({
  onSearchClick,
  onMenuClick,
  cartCount = 0,
}: HeaderProps) {
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();

  const isActiveLink = (href: string) => {
    if (href === "/") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement | null>(null);
  const { wishlistCount } = useWishlist();

  useEffect(() => {
    if (!showUserMenu) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setShowUserMenu(false);
      }
    };

    const handleScroll = () => {
      setShowUserMenu(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, {
      passive: true,
    });
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [showUserMenu]);

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3 max-[320px]:px-2 lg:px-12">
      {/* Mobile hamburger */}
      <button
        onClick={onMenuClick}
        className="p-1 lg:hidden"
        type="button"
        aria-label="Open menu"
      >
        <Menu size={24} className="text-gray-700" />
      </button>

      {/* Logo */}
      <Link
        href="/"
        className="flex items-center gap-2 text-lg font-semibold text-emerald-700 md:text-xl"
      >
        <Image
          src="/assets/logo.JPG"
          alt="Shoply Logo"
          width={32}
          height={32}
          className="rounded-lg"
        />

        <span className="block">Shoply</span>
      </Link>

      {/* Desktop navigation */}
      <nav className="hidden items-center gap-8 lg:flex">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActiveLink(link.href) ? "page" : undefined}
            className={`text-sm font-medium transition ${
              isActiveLink(link.href)
                ? "text-emerald-700"
                : "text-gray-600 hover:text-emerald-700"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      {/* Right section */}
      <div className="flex items-center gap-3">
        {!loading && user ? (
          <>
            <Link
              href="/shop/wishlist"
              aria-label={`Wishlist${wishlistCount > 0 ? `, ${wishlistCount} items` : ""}`}
              className="relative inline-flex items-center"
            >
              <Heart
                size={22}
                className="text-gray-600 transition-colors hover:text-emerald-700"
              />

              {wishlistCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-700 px-1 text-[10px] font-bold text-white">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>
            {/* Notifications */}
            <div>
              <NotificationBell />
            </div>

            {/* Cart - logged-in users only, large screens */}
            <Link
              href="/shop/cart"
              className="relative hidden p-1 lg:block"
              aria-label="Shopping cart"
            >
              <ShoppingCart
                size={22}
                className="text-gray-700 transition hover:text-emerald-700"
              />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-700 text-xs text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Search - logged-in users only, large screens */}
            <button
              onClick={onSearchClick}
              type="button"
              aria-label="Search products"
              className="hidden p-1 text-gray-700 transition hover:text-emerald-700 lg:block"
            >
              <Search size={22} />
            </button>

            {/* Desktop user menu */}
            <div className="relative hidden lg:block" ref={userMenuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 rounded-xl p-2 transition hover:bg-gray-50"
                type="button"
                aria-expanded={showUserMenu}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100">
                  <span className="text-sm font-bold text-emerald-700">
                    {user.name?.[0] || "U"}
                  </span>
                </div>

                <span className="text-sm font-medium text-gray-700">
                  {user.name?.split(" ")[0]}
                </span>
              </button>

              {/* User dropdown */}
              {showUserMenu && (
                <div className="absolute right-0 top-full z-[60] mt-2 w-48 rounded-xl border border-gray-100 bg-white py-2 shadow-lg">
                  <Link
                    href="/dashboard"
                    onClick={() => setShowUserMenu(false)}
                    className={`flex items-center gap-2 px-4 py-2 text-sm ${
                      pathname === "/dashboard" ||
                      pathname.startsWith("/dashboard/")
                        ? "bg-emerald-50 font-semibold text-emerald-700"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <User size={16} />
                    My Account
                  </Link>

                  <Link
                    href="/shop/orders"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <Package size={16} />
                    My Orders
                  </Link>

                  {user.role === "SELLER" && (
                    <>
                      <hr className="my-1" />

                      <p className="px-4 py-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Seller Center
                      </p>

                      <Link
                        href="/dashboard/seller"
                        onClick={() => setShowUserMenu(false)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium ${
                          pathname === "/dashboard/seller" ||
                          pathname.startsWith("/dashboard/seller/")
                            ? "bg-emerald-50 text-emerald-700"
                            : "text-emerald-700 hover:bg-emerald-50"
                        }`}
                      >
                        <Store size={16} />
                        Seller Dashboard
                      </Link>
                    </>
                  )}

                  {user.role === "ADMIN" && (
                    <>
                      <hr className="my-1" />

                      <Link
                        href="/dashboard/admin"
                        onClick={() => setShowUserMenu(false)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold ${
                          pathname === "/dashboard/admin" ||
                          pathname.startsWith("/dashboard/admin/")
                            ? "bg-purple-50 text-purple-700"
                            : "text-purple-700 hover:bg-purple-50"
                        }`}
                      >
                        <Shield size={16} />
                        Admin Panel
                      </Link>
                    </>
                  )}

                  <hr className="my-2" />

                  <button
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                    type="button"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </>
        ) : !loading ? (
          <div className="hidden h-10 w-[150px] lg:block" aria-hidden="true" />
        ) : (
          /* Guest actions */
          <>
            {/* Desktop login and signup */}
            <div className="hidden items-center gap-2 lg:flex">
              <Link
                href="/auth/login"
                className="px-3 py-2 text-sm font-medium text-gray-600 transition hover:text-emerald-700"
              >
                Login
              </Link>

              <Link
                href="/auth/signup"
                className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Sign Up
              </Link>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
