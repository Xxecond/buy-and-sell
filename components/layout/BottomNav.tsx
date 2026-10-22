"use client";

import { Home, Search, ShoppingCart, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/auth/authContext";
import { useCart } from "@/contexts/cart/cartContext";

export default function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { cartCount } = useCart();

  const navItems = [
    { label: "Home", href: "/", icon: Home },
    { label: "Search", href: "/search", icon: Search },
    { label: "Cart", href: "/shop/cart", icon: ShoppingCart },
    {
      label: user ? (user.name ? user.name.split(" ")[0] : "Profile") : "Login",
      href: user ? "/dashboard" : "/auth/login",
      icon: User,
    },
  ];

  return (
    <nav className="sticky bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 flex items-center justify-between px-4 max-[320px]:px-2 py-2 pb-4 lg:hidden">
      {navItems.map(({ label, href, icon: Icon }) => {
        const active = pathname === href;
        const isCartItem = label === "Cart";

        return (
          <Link
            key={href}
            href={href}
            className="relative flex flex-col items-center gap-0.5"
          >
            <div className="relative">
              <Icon
                size={22}
                className={active ? "text-emerald-700" : "text-gray-400"}
              />

              {isCartItem && cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-700 px-1 text-[10px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </div>
            <span
              className={`text-xs ${active ? "text-emerald-700 font-semibold" : "text-gray-400"}`}
            >
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
