"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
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

const EMPTY_ITEMS: CartItem[] = [];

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
    data,
    isLoading: loading,
    refetch,
  } = useQuery({
    queryKey: queryKeys.cart.all,
    queryFn: getCart,
    enabled: !authLoading && !!user,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
  });

  const cart = user ? (data ?? null) : null;
  const items = cart?.items ?? EMPTY_ITEMS;

  const cartCount = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  );

  const invalidateCart = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.cart.all,
      exact: true,
    });
  }, [queryClient]);

  const refreshCart = useCallback(async () => {
    if (authLoading) return;

    if (!user) {
      queryClient.setQueryData(queryKeys.cart.all, null);
      return;
    }

    await refetch();
  }, [authLoading, queryClient, refetch, user]);

  const addItem = useCallback(
    async (productId: number, quantity = 1) => {
      await addToCart(productId, quantity);
      await invalidateCart();
    },
    [invalidateCart],
  );

  const updateItem = useCallback(
    async (itemId: number, quantity: number) => {
      await updateCartItem(itemId, quantity);
      await invalidateCart();
    },
    [invalidateCart],
  );

  const removeItem = useCallback(
    async (itemId: number) => {
      await removeFromCart(itemId);
      await invalidateCart();
    },
    [invalidateCart],
  );

  const clear = useCallback(async () => {
    await clearCart();
    await invalidateCart();
  }, [invalidateCart]);

  const value = useMemo(
    () => ({
      cart,
      items,
      cartCount,
      loading: authLoading || loading,
      addItem,
      updateItem,
      removeItem,
      clear,
      refreshCart,
    }),
    [
      cart,
      items,
      cartCount,
      authLoading,
      loading,
      addItem,
      updateItem,
      removeItem,
      clear,
      refreshCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
};
