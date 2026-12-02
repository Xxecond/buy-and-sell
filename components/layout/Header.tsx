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
import NotificationBell from "@/features/notification/components/NotificationBell";
import { useWishlist } from "@/contexts/wishlist/wishlistContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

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
  const { wishlistCount } = useWishlist();

  const isActiveLink = (href: string) => {
    if (href === "/") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const isMyAccountActive =
    pathname === "/dashboard" ||
    (pathname.startsWith("/dashboard/") &&
      !pathname.startsWith("/dashboard/seller") &&
      !pathname.startsWith("/dashboard/admin"));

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
            {/* Wishlist */}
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
            <div className="hidden lg:block">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="flex items-center gap-2 rounded-xl p-2 transition hover:bg-gray-50 focus:outline-none"
                    type="button"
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
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-48">
                  {/* My Account */}
                  <DropdownMenuItem
                    asChild
                    className={
                      isMyAccountActive
                        ? "bg-emerald-50 font-semibold text-emerald-700 focus:bg-emerald-50 focus:text-emerald-700"
                        : ""
                    }
                  >
                    <Link
                      href="/dashboard"
                      aria-current={isMyAccountActive ? "page" : undefined}
                      className={
                        isMyAccountActive
                          ? "bg-emerald-50 font-semibold text-emerald-700"
                          : ""
                      }
                    >
                      <User size={16} className="mr-2" />
                      My Account
                    </Link>
                  </DropdownMenuItem>

                  {/* My Orders */}
                  <DropdownMenuItem
                    asChild
                    className={
                      isActiveLink("/shop/orders")
                        ? "bg-emerald-50 font-semibold text-emerald-700 focus:bg-emerald-50 focus:text-emerald-700"
                        : ""
                    }
                  >
                    <Link
                      href="/shop/orders"
                      aria-current={
                        isActiveLink("/shop/orders") ? "page" : undefined
                      }
                      className={
                        isActiveLink("/shop/orders")
                          ? "bg-emerald-50 font-semibold text-emerald-700"
                          : ""
                      }
                    >
                      <Package size={16} className="mr-2" />
                      My Orders
                    </Link>
                  </DropdownMenuItem>

                  {/* Seller Center */}
                  {user.role === "SELLER" && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuLabel>Seller Center</DropdownMenuLabel>
                      <DropdownMenuItem
                        asChild
                        className={
                          isActiveLink("/dashboard/seller")
                            ? "bg-emerald-50 font-semibold text-emerald-700 focus:bg-emerald-50 focus:text-emerald-700"
                            : "text-emerald-700 focus:text-emerald-700"
                        }
                      >
                        <Link
                          href="/dashboard/seller"
                          aria-current={
                            isActiveLink("/dashboard/seller")
                              ? "page"
                              : undefined
                          }
                          className={
                            isActiveLink("/dashboard/seller")
                              ? "bg-emerald-50 font-semibold text-emerald-700"
                              : "text-emerald-700"
                          }
                        >
                          <Store size={16} className="mr-2" />
                          Seller Dashboard
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}

                  {/* Admin Panel */}
                  {user.role === "ADMIN" && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        asChild
                        className={
                          isActiveLink("/dashboard/admin")
                            ? "bg-purple-50 font-semibold text-purple-700 focus:bg-purple-50 focus:text-purple-700"
                            : "text-purple-700 focus:text-purple-700"
                        }
                      >
                        <Link
                          href="/dashboard/admin"
                          aria-current={
                            isActiveLink("/dashboard/admin")
                              ? "page"
                              : undefined
                          }
                          className={
                            isActiveLink("/dashboard/admin")
                              ? "bg-purple-50 font-semibold text-purple-700"
                              : "text-purple-700"
                          }
                        >
                          <Shield size={16} className="mr-2" />
                          Admin Panel
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}

                  <DropdownMenuSeparator />

                  {/* Logout */}
                  <DropdownMenuItem
                    onSelect={() => logout()}
                    className="text-red-600 focus:bg-red-50 focus:text-red-600"
                  >
                    <LogOut size={16} className="mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </>
        ) : loading ? (
          <div className="hidden h-10 w-[150px] lg:block" aria-hidden="true" />
        ) : (
          /* Guest actions */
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
        )}
      </div>
    </header>
  );
}
