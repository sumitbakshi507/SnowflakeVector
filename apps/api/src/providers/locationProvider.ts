export interface LocationSuggestion {
  displayName: string;
  lat: number;
  lon: number;
  country?: string;
}

interface NominatimItem {
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    country?: string;
  };
}

const CACHE_TTL_MS = 5 * 60 * 1000;
const MIN_INTERVAL_MS = 1100;
const queryCache = new Map<string, { expiresAt: number; data: LocationSuggestion[] }>();
let lastRequestAt = 0;

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function enforceMinimumInterval(): Promise<void> {
  const elapsed = Date.now() - lastRequestAt;
  if (elapsed < MIN_INTERVAL_MS) {
    await sleep(MIN_INTERVAL_MS - elapsed);
  }
  lastRequestAt = Date.now();
}

export async function searchOpenSourceLocations(query: string): Promise<LocationSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  const cacheKey = trimmed.toLowerCase();
  const cached = queryCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  await enforceMinimumInterval();

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", trimmed);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", "6");

  const response = await fetch(url, {
    headers: {
      "User-Agent": "travel-itinerary-app/0.1",
      Accept: "application/json"
    }
  });

  if (!response.ok) {
    return [];
  }

  const results = (await response.json()) as NominatimItem[];
  const mapped = results.map((item) => ({
    displayName: item.display_name,
    lat: Number(item.lat),
    lon: Number(item.lon),
    country: item.address?.country
  }));

  queryCache.set(cacheKey, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    data: mapped
  });

  return mapped;
}
