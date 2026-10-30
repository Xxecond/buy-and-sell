"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";

import { User, AuthContextType } from "@/features/auth/types";

import {
  loginUser,
  signupUser,
  logoutUser,
  getCurrentUser,
  resendVerificationEmail,
} from "@/features/auth/services/auth";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { queryKeys } from "@/lib/react-query/queryKeys";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();
  const { data: currentUser, isLoading: sessionLoading } = useCurrentUser();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(currentUser ?? null);
    setLoading(sessionLoading);
  }, [currentUser, sessionLoading]);

  // =========================
  // LOGIN
  // =========================

  const login = async (email: string, password: string) => {
    setLoading(true);

    try {
      await loginUser(email, password);
      await refreshUser();
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // SIGNUP
  // =========================

  const signup = async (name: string, email: string, password: string) => {
    setLoading(true);

    try {
      return await signupUser(name, email, password);
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // RESEND EMAIL
  // =========================

  const resendEmail = async (email: string) => {
    setLoading(true);

    try {
      return await resendVerificationEmail(email);
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // LOGOUT
  // =========================

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      queryClient.removeQueries({
        queryKey: queryKeys.auth.currentUser,
        exact: true,
      });
      queryClient.removeQueries({ queryKey: queryKeys.cart.all, exact: false });
      queryClient.removeQueries({
        queryKey: queryKeys.wishlist.all,
        exact: false,
      });
      setUser(null);
    }
  };

  // =========================
  // REFRESH USER
  // =========================

  const refreshUser = async () => {
    try {
      const currentUserData = await getCurrentUser();
      queryClient.setQueryData(queryKeys.auth.currentUser, currentUserData);
      setUser(currentUserData);
      return currentUserData;
    } catch (error) {
      queryClient.setQueryData(queryKeys.auth.currentUser, null);
      setUser(null);
      return null;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        refreshUser,
        loading,
        login,
        signup,
        resendEmail,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
