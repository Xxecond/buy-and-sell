const DEFAULT_API_BASE = "http://localhost:5000";

const getApiBase = () => {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();

  if (!configured) return DEFAULT_API_BASE;

  if (configured.startsWith("/")) return "";

  return configured.replace(/\/+$/, "").replace(/\/api$/, "");
};

export const getImageUrl = (imageUrl?: string | null) => {
  if (!imageUrl) return "";

  const normalized = imageUrl.trim();

  if (!normalized) return "";

  if (/^https?:\/\//i.test(normalized) || normalized.startsWith("data:")) {
    return normalized;
  }

  const backendBase = getApiBase();
  const path = normalized.startsWith("/") ? normalized : `/${normalized}`;

  return backendBase ? `${backendBase}${path}` : path;
};
