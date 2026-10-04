"use client";

import { X, LogOut, User, Store, Shield } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/contexts/auth/authContext";
import { Button } from "@/components/ui/button";

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const links = [
  { label: "Home", href: "/" },
  { label: "Categories", href: "/categories" },
  { label: "New Arrivals", href: "/new-arrivals" },
  { label: "Sale", href: "/sale" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Size Guide", href: "/size-guide" },
  { label: "Help", href: "/help" },
];

export default function HamburgerMenu({ isOpen, onClose }: HamburgerMenuProps) {
  const { user, logout } = useAuth();

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="bg-white relative w-3/5 h-full shadow-xl flex flex-col p-6 max-[320px]:px-2 gap-2">
            <div className="flex items-center justify-between mb-6 ">
              <div className=" flex items-center gap-2 font-semibold text-lg text-emerald-700">
                <Image
                  src="/assets/logo.JPG"
                  alt="Shoply Logo"
                  width={32}
                  height={32}
                  className="rounded-lg"
                />
                Shoply
              </div>
              <button onClick={onClose}>
                <X size={24} className="text-gray-700" />
              </button>
            </div>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                className="py-2 border-b border-gray-100 text-gray-700 text-sm font-medium hover:text-emerald-700 transition"
              >
                {link.label}
              </Link>
            ))}
            <div className="absolute w-[80%] bottom-23 flex flex-col gap-3">
              {user ? (
                <>
                  {user.role === "Buyer" && (
                    <Link
                      href="/dashboard"
                      onClick={onClose}
                      className="w-full flex items-center justify-center gap-2 py-3 border border-gray-200 text-gray-700 rounded-xl font-semibold"
                    >
                      <User size={16} />
                      My Account
                    </Link>
                  )}
                  {user.role === "SELLER" && (
                    <Link
                      href="/dashboard/seller"
                      onClick={onClose}
                      className="w-full flex items-center justify-center gap-2 py-3 border border-emerald-700 text-emerald-700 rounded-xl font-semibold"
                    >
                      <Store size={16} />
                      Seller Dashboard
                    </Link>
                  )}
                  {user.role === "ADMIN" && (
                    <Link
                      href="/dashboard/admin"
                      onClick={onClose}
                      className="w-full flex items-center justify-center gap-2 py-3 border border-purple-300 text-purple-700 rounded-xl font-semibold"
                    >
                      <Shield size={16} />
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      onClose();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 border border-red-200 text-red-600 rounded-xl font-semibold"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/auth/login" onClick={onClose}>
                    <Button variant="outline">Login</Button>
                  </Link>
                  <Link href="/auth/signup" onClick={onClose}>
                    <Button variant="special" className="w-full">
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
          <div className="flex-1 bg-black/40" onClick={onClose} />
        </div>
      )}
    </>
  );
}
