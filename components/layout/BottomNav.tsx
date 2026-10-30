"use client";
import { Home, Search, ShoppingCart, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/auth/authContext";
import { useCart } from "@/contexts/cart/cartContext";
type BottomNavProps = {
  onSearchClick: () => void;
  isSearchOpen: boolean;
};
export default function BottomNav({
  onSearchClick,
  isSearchOpen,
}: BottomNavProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  console.log("bottomnav",user?.name);
  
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
    <nav className="sticky bottom-0 left-0 right-0 z-50 flex items-center justify-between border-t border-gray-100 bg-white px-4 py-2 pb-4 max-[320px]:px-2 lg:hidden">
      {navItems.map(({ label, href, icon: Icon }) => {
        const active = pathname === href;
        const isCartItem = label === "Cart";
        const isSearchItem = label === "Search";
        const isActive = active || (isSearchItem && isSearchOpen);
        const content = (
          <>
            <div className="relative">
              <Icon
                size={22}
                className={isActive ? "text-emerald-700" : "text-gray-400"}
              />
              {isCartItem && cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-700 px-1 text-[10px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </div>
            <span
              className={`text-xs ${
                isActive ? "font-semibold text-emerald-700" : "text-gray-400"
              }`}
            >
              {label}
            </span>
          </>
        );
        if (isSearchItem) {
          return (
            <button
              key={href}
              type="button"
              onClick={onSearchClick}
              aria-label={isSearchOpen ? "Close search" : "Open search"}
              aria-pressed={isSearchOpen}
              className="relative flex flex-col items-center gap-0.5 hover:cursor-pointer"
            >
              {content}
            </button>
          );
        }
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className="relative flex flex-col items-center gap-0.5"
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
