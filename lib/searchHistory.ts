export const SEARCH_HISTORY_KEY = "shoply-search-history";
export const SEARCH_HISTORY_LIMIT = 8;

export function readSearchHistory(): string[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(SEARCH_HISTORY_KEY);

    if (!raw) return [];

    const parsed = JSON.parse(raw) as unknown;

    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean)
      .filter((item, index, array) => array.findIndex((candidate) => candidate.toLowerCase() === item.toLowerCase()) === index)
      .slice(0, SEARCH_HISTORY_LIMIT);
  } catch {
    return [];
  }
}

export function writeSearchHistory(items: string[]) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(
      SEARCH_HISTORY_KEY,
      JSON.stringify(items.slice(0, SEARCH_HISTORY_LIMIT)),
    );
  } catch {
    // ignore storage write failures
  }
}

export function addRecentSearch(term: string) {
  const trimmed = term.trim();

  if (!trimmed) {
    return readSearchHistory();
  }

  const normalized = trimmed.replace(/\s+/g, " ");
  const current = readSearchHistory();
  const next = [normalized, ...current.filter((item) => item.toLowerCase() !== normalized.toLowerCase())].slice(0, SEARCH_HISTORY_LIMIT);

  writeSearchHistory(next);

  return next;
}

export function getPopularSearches(terms: string[] = readSearchHistory()) {
  const counts = new Map<string, number>();

  terms.forEach((term) => {
    const normalized = term.trim();

    if (!normalized) return;

    counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
  });

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([term]) => term)
    .slice(0, 6);
}
