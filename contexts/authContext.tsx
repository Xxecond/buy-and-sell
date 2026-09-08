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
  ResendVerificationResponse,
} from "@/lib/type";

import {
  loginUser,
  signupUser,
  logoutUser,
  getCurrentUser,
  resendVerificationEmail,
} from "@/lib/auth";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  refreshUser: () => Promise<User | null>;

  login: (email: string, password: string) => Promise<void>;

  signup: (
    name: string,
    email: string,
    password: string,
  ) => Promise<SignupResponse>;

  resendEmail: (email: string) => Promise<ResendVerificationResponse>;

  logout: () => Promise<void>;
};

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

  const signup = async (
    name: string,
    email: string,
    password: string,
  ) => {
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
    const currentUser = await getCurrentUser();

    setUser(currentUser);

    return currentUser;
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
