const DEFAULT_API_BASE = "http://localhost:5000";

const getApiBase = () => {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();

  if (!configured) {
    if (typeof window !== "undefined") {
      return window.location.origin;
    }

    return DEFAULT_API_BASE;
  }

  if (configured === "/api") {
    return "";
  }

  if (configured.startsWith("/")) {
    return "";
  }

  return configured.replace(/\/+$/, "");
};

export const getImageUrl = (imageUrl?: string | null) => {
  if (!imageUrl) {
    return "";
  }

  const normalized = imageUrl.trim();

  if (!normalized) {
    return "";
  }

  if (/^https?:\/\//i.test(normalized) || normalized.startsWith("data:")) {
    return normalized;
  }

  const base = getApiBase();

  if (base) {
    const path = normalized.startsWith("/") ? normalized : `/${normalized}`;
    return `${base}${path}`;
  }

  return normalized.startsWith("/") ? normalized : `/${normalized}`;
};
