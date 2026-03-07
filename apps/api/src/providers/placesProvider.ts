import type { ItineraryItem } from "../types/itinerary.js";

interface WikipediaGeoSearchResponse {
  query?: {
    geosearch?: Array<{
      pageid: number;
      title: string;
      dist: number;
    }>;
  };
}

export async function fetchNearbyPlaces(latitude: number, longitude: number): Promise<ItineraryItem[]> {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("list", "geosearch");
  url.searchParams.set("gscoord", `${latitude}|${longitude}`);
  url.searchParams.set("gsradius", "10000");
  url.searchParams.set("gslimit", "6");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");

  const response = await fetch(url);
  if (!response.ok) {
    return [];
  }

  const data = (await response.json()) as WikipediaGeoSearchResponse;
  const places = data.query?.geosearch ?? [];

  return places.map((place) => ({
    title: place.title,
    description: `Approx. ${Math.round(place.dist)}m from city center point`,
    source: "wikipedia-geosearch",
    sourceType: "api",
    confidence: "verified",
    fetchedAt: new Date().toISOString(),
    link: `https://en.wikipedia.org/?curid=${place.pageid}`
  }));
}
