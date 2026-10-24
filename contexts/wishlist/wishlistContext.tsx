"use client";
import {
  createContext,
  useContext,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from "@/features/wishlist/services/wish";
import { useAuth } from "@/contexts/auth/authContext";
import { queryKeys } from "@/lib/react-query/queryKeys";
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
  wishlistCount: number;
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
  const queryClient = useQueryClient();
  const {
    data: wishlist = [],
    isLoading: loading,
    refetch,
  } = useQuery<WishlistItem[]>({
    queryKey: queryKeys.wishlist.all,
    queryFn: getWishlist,
    enabled: !authLoading && !!user,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
  });
  const wishlistCount = wishlist.length;
  const refreshWishlist = useCallback(async () => {
    if (authLoading) {
      return;
    }
    if (!user) {
      queryClient.setQueryData(queryKeys.wishlist.all, []);
      return;
    }
    await refetch();
  }, [authLoading, queryClient, refetch, user]);
  useEffect(() => {
    if (!authLoading && !user) {
      queryClient.setQueryData(queryKeys.wishlist.all, []);
    }
  }, [authLoading, queryClient, user]);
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
      } else {
        await addToWishlist(productId);
      }
      await queryClient.invalidateQueries({
        queryKey: queryKeys.wishlist.all,
        exact: true,
      });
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
        wishlistCount,
        loading: authLoading || loading,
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
