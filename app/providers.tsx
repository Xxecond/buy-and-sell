"use client";

import { ReactNode } from "react";

import { NotificationProvider } from "@/contexts/notification/notificationContext";
import { AuthProvider } from "@/contexts";
import { CartProvider } from "@/contexts/cart/cartContext";
import { WishlistProvider } from "@/contexts/wishlist/wishlistContext";


interface ProvidersProps {
  children: ReactNode;
}


export default function Providers({ children }: ProvidersProps) {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <NotificationProvider>{children}</NotificationProvider>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
