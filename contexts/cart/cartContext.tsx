"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  type Cart,
  type CartItem,
} from "@/features/cart/services/cart";
import { useAuth } from "@/contexts/auth/authContext";
import { queryKeys } from "@/lib/react-query/queryKeys";

type CartContextType = {
  cart: Cart | null;
  items: CartItem[];
  cartCount: number;
  loading: boolean;
  addItem: (productId: number, quantity?: number) => Promise<void>;
  updateItem: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clear: () => Promise<void>;
  refreshCart: () => Promise<void>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: cart,
    isLoading: loading,
    refetch,
  } = useQuery({
    queryKey: queryKeys.cart.all,
    queryFn: getCart,
    enabled: !authLoading && !!user,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
  });

  const refreshCart = useCallback(async () => {
    if (authLoading) {
      return;
    }

    if (!user) {
      queryClient.setQueryData(queryKeys.cart.all, null);
      return;
    }

    await refetch();
  }, [authLoading, queryClient, refetch, user]);

  useEffect(() => {
    if (!authLoading && !user) {
      queryClient.setQueryData(queryKeys.cart.all, null);
    }
  }, [authLoading, queryClient, user]);

  // =========================
  // ADD ITEM
  // =========================
  const addItem = useCallback(
    async (productId: number, quantity = 1) => {
      await addToCart(productId, quantity);
      await queryClient.invalidateQueries({ queryKey: queryKeys.cart.all, exact: true });
    },
    [queryClient],
  );

  // =========================
  // UPDATE ITEM
  // =========================
  const updateItem = useCallback(
    async (itemId: number, quantity: number) => {
      await updateCartItem(itemId, quantity);
      await queryClient.invalidateQueries({ queryKey: queryKeys.cart.all, exact: true });
    },
    [queryClient],
  );

  // =========================
  // REMOVE ITEM
  // =========================
  const removeItem = useCallback(
    async (itemId: number) => {
      await removeFromCart(itemId);
      await queryClient.invalidateQueries({ queryKey: queryKeys.cart.all, exact: true });
    },
    [queryClient],
  );

  // =========================
  // CLEAR CART
  // =========================
  const clear = useCallback(async () => {
    await clearCart();
    await queryClient.invalidateQueries({ queryKey: queryKeys.cart.all, exact: true });
  }, [queryClient]);

  const items = cart?.items ?? [];
  const cartCount = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart: cart ?? null,
        items,
        cartCount,
        loading: authLoading || loading,
        addItem,
        updateItem,
        removeItem,
        clear,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
};
