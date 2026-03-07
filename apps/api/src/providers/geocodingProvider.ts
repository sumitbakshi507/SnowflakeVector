export interface GeocodeResult {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
}

export async function geocodeLocation(query: string): Promise<GeocodeResult | null> {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", query);
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");

  const response = await fetch(url);
  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as {
    results?: Array<{
      name: string;
      country?: string;
      latitude: number;
      longitude: number;
    }>;
  };

  const top = data.results?.[0];
  if (!top) {
    return null;
  }

  return {
    name: top.name,
    country: top.country,
    latitude: top.latitude,
    longitude: top.longitude
  };
}
