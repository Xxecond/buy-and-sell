"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from "@/features/wishlist/services/wish";
import { useAuth } from "@/contexts/auth/authContext";
type WishlistItem = {
  id: number;
  productId: number;
  product: {
    id: number;
    title: string;
    price: number | string;
    imageUrl: string;
    stock: number;
    available: boolean;
  };
};
type WishlistContextType = {
  wishlist: WishlistItem[];
  loading: boolean;
  toggleWishlist: (productId: number) => Promise<void>;
  isWishlisted: (productId: number) => boolean;
  refreshWishlist: () => Promise<void>;
};
const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined,
);
export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const refreshWishlist = useCallback(async () => {
    if (!user) {
      setWishlist([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await getWishlist();
      setWishlist(data);
    } catch (error) {
      console.error("Failed to load wishlist:", error);
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  }, [user]);
  useEffect(() => {
    if (authLoading) {
      return;
    }
    refreshWishlist();
  }, [authLoading, refreshWishlist]);
  const toggleWishlist = async (productId: number) => {
    if (!user) {
      return;
    }
    const alreadyWishlisted = wishlist.some(
      (item) => item.productId === productId,
    );
    try {
      if (alreadyWishlisted) {
        await removeFromWishlist(productId);
        setWishlist((prev) =>
          prev.filter((item) => item.productId !== productId),
        );
      } else {
        const newItem = await addToWishlist(productId);
        setWishlist((prev) => [...prev, newItem]);
      }
    } catch (error) {
      console.error("Failed to update wishlist:", error);
    }
  };
  const isWishlisted = (productId: number) => {
    return wishlist.some((item) => item.productId === productId);
  };
  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        toggleWishlist,
        isWishlisted,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }
  return context;
};
