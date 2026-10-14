"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import SearchBar from "@/components/SearchBar";

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const recentSearches = ["White T-Shirt", "Black Jeans", "Running Sneakers"];
const popularSearches = ["T-Shirts", "Hoodies", "Jeans", "Sneakers", "Watches", "Jackets"];

export default function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  if (!isOpen) return null;

  const submitSearch = (nextQuery: string) => {
    const trimmed = nextQuery.trim();
    onClose();

    if (!trimmed) return;

    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white">
      <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3">
        <SearchBar
          value={query}
          onChange={setQuery}
          onSubmit={submitSearch}
          placeholder="Search products..."
          className="flex-1 border-0 bg-transparent px-0 py-0 shadow-none ring-0 focus-within:ring-0"
          inputClassName="text-base"
          autoFocus
        />

        <button type="button" onClick={onClose} aria-label="Close search">
          <X size={22} className="text-gray-600" />
        </button>
      </div>

      <div className="flex flex-col gap-6 p-4">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
            Recent Searches
          </p>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => submitSearch(item)}
                className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700 transition hover:bg-gray-200"
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
            Popular Searches
          </p>
          <div className="flex flex-wrap gap-2">
            {popularSearches.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => submitSearch(item)}
                className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700 transition hover:bg-emerald-100"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}