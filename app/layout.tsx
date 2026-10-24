"use client";
import "../styles/globals.css";
import Providers from "./providers";
import { useCart } from "@/contexts/cart/cartContext";
import Header from "@/components/layout/Header";
import HamburgerMenu from "@/components/layout/HamburgerMenu";
import SearchOverlay from "@/components/layout/SearchOverlay";
import BottomNav from "@/components/layout/BottomNav";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
function LayoutShell({ children }: { children: React.ReactNode }) {
  const [showMenu, setShowMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const pathname = usePathname();
  const isAuthPage = pathname?.startsWith("/auth");
  const { cartCount } = useCart();
  // Close overlays whenever the route changes.
  useEffect(() => {
    setShowSearch(false);
    setShowMenu(false);
  }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      {!isAuthPage && (
        <Header
          onMenuClick={() => setShowMenu(true)}
          onSearchClick={() => setShowSearch(true)}
          cartCount={cartCount}
        />
      )}
      <HamburgerMenu isOpen={showMenu} onClose={() => setShowMenu(false)} />
      <SearchOverlay isOpen={showSearch} onClose={() => setShowSearch(false)} />
      <main className="flex-1">{children}</main>
      {!isAuthPage && (
        <BottomNav
          onSearchClick={() => setShowSearch((previous) => !previous)}
          isSearchOpen={showSearch}
        />
      )}
    </div>
  );
}
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        <Providers>
          <LayoutShell>{children}</LayoutShell>
        </Providers>
      </body>
    </html>
  );
}
