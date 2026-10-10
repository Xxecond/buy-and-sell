"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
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
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  // =========================
  // LOAD CART
  // =========================
  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(null);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await getCart();
      setCart(data);
    } catch (error) {
      console.error("Failed to load cart:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);
  // =========================
  // INITIAL CART LOAD
  // =========================
  useEffect(() => {
    if (authLoading) return;
    if (user) {
      void refreshCart();
    } else {
      setCart(null);
      setLoading(false);
    }
  }, [user, authLoading, refreshCart]);
  // =========================
  // ADD ITEM
  // =========================
  const addItem = useCallback(
    async (productId: number, quantity = 1) => {
      await addToCart(productId, quantity);
      await refreshCart();
    },
    [refreshCart],
  );
  // =========================
  // UPDATE ITEM
  // =========================
  const updateItem = useCallback(
    async (itemId: number, quantity: number) => {
      await updateCartItem(itemId, quantity);
      await refreshCart();
    },
    [refreshCart],
  );
  // =========================
  // REMOVE ITEM
  // =========================
  const removeItem = useCallback(
    async (itemId: number) => {
      await removeFromCart(itemId);
      await refreshCart();
    },
    [refreshCart],
  );
  // =========================
  // CLEAR CART
  // =========================
  const clear = useCallback(async () => {
    await clearCart();
    await refreshCart();
  }, [refreshCart]);
  const items = cart?.items ?? [];
  const cartCount = items.reduce((total, item) => total + item.quantity, 0);
  return (
    <CartContext.Provider
      value={{
        cart,
        items,
        cartCount,
        loading,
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
