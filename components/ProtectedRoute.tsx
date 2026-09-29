"use client";

import { useAuth } from "@/contexts/auth/authContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "BUYER" | "SELLER" | "ADMIN";
  redirectTo?: string;
}

export default function ProtectedRoute({
  children,
  requiredRole,
  redirectTo = "/auth/login",
}: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace(redirectTo);
      return;
    }

    if (
      requiredRole &&
      user.role !== requiredRole &&
      user.role !== "ADMIIN"
    ) {
      router.replace("/");
    }
  }, [
    user,
    loading,
    requiredRole,
    redirectTo,
    router,
  ]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-emerald-700" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (
    requiredRole &&
    user.role !== requiredRole &&
    user.role !== "ADMIN"
  ) {
    return null;
  }

  return <>{children}</>;
}