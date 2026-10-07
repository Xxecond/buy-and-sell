"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

import {
  User,
  SignupResponse,
  ResendEmailResponse,
  AuthContextType,
} from "./type";

import {
  loginUser,
  signupUser,
  logoutUser,
  getCurrentUser,
  resendVerificationEmail,
} from "@/features/auth/services/auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const [loading, setLoading] = useState(true);

  // =========================
  // RESTORE AUTH SESSION
  // =========================

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await getCurrentUser();

        setUser(currentUser);
      } catch (error) {
        // No valid session means the visitor
        // is simply a guest.
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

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
      setUser(null);
    }
  };

  // =========================
  // REFRESH USER
  // =========================

  const refreshUser = async () => {
    try {
      const currentUser = await getCurrentUser();

      setUser(currentUser);

      return currentUser;
    } catch (error) {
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


