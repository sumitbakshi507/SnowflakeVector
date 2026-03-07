import type { ItineraryItem } from "../types/itinerary.js";

interface AmadeusTokenResponse {
  access_token: string;
  expires_in: number;
}

interface AmadeusLocationResponse {
  data?: Array<{
    iataCode?: string;
  }>;
}

interface AmadeusFlightOffersResponse {
  data?: Array<{
    price?: {
      total?: string;
      currency?: string;
    };
    itineraries?: Array<{
      duration?: string;
      segments?: Array<{
        departure?: { iataCode?: string; at?: string };
        arrival?: { iataCode?: string; at?: string };
        carrierCode?: string;
        number?: string;
      }>;
    }>;
  }>;
}

let tokenCache: { token: string; expiresAt: number } | null = null;

function getBaseUrl(): string {
  return process.env.AMADEUS_BASE_URL ?? "https://test.api.amadeus.com";
}

function isEnabled(): boolean {
  return Boolean(process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET);
}

async function fetchAccessToken(): Promise<string | null> {
  if (!isEnabled()) {
    return null;
  }

  if (tokenCache && Date.now() < tokenCache.expiresAt) {
    return tokenCache.token;
  }

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: process.env.AMADEUS_CLIENT_ID ?? "",
    client_secret: process.env.AMADEUS_CLIENT_SECRET ?? ""
  });

  const response = await fetch(`${getBaseUrl()}/v1/security/oauth2/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as AmadeusTokenResponse;
  const safetyMs = 30_000;
  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000 - safetyMs
  };

  return data.access_token;
}

async function resolveIataCode(query: string, token: string): Promise<string | null> {
  const url = new URL(`${getBaseUrl()}/v1/reference-data/locations`);
  url.searchParams.set("subType", "CITY,AIRPORT");
  url.searchParams.set("keyword", query);
  url.searchParams.set("page[limit]", "1");

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as AmadeusLocationResponse;
  return data.data?.[0]?.iataCode ?? null;
}

function toFlightItem(
  offer: NonNullable<AmadeusFlightOffersResponse["data"]>[number],
  originCode: string,
  destinationCode: string
): ItineraryItem | null {
  const firstItinerary = offer.itineraries?.[0];
  const firstSegment = firstItinerary?.segments?.[0];

  if (!firstSegment) {
    return null;
  }

  const carrier = firstSegment.carrierCode ?? "Carrier";
  const flightNumber = firstSegment.number ?? "";
  const departAt = firstSegment.departure?.at ?? "";
  const arriveAt = firstSegment.arrival?.at ?? "";

  return {
    title: `${carrier}${flightNumber ? ` ${flightNumber}` : ""}: ${originCode} to ${destinationCode}`,
    description: `Departs ${departAt} | Arrives ${arriveAt}${firstItinerary?.duration ? ` | Duration ${firstItinerary.duration}` : ""}`,
    source: "amadeus-api",
    sourceType: "api",
    confidence: "verified",
    fetchedAt: new Date().toISOString(),
    price: offer.price?.total
      ? {
          amount: Number(offer.price.total),
          currency: offer.price.currency ?? "USD"
        }
      : undefined,
    link: "https://www.google.com/travel/flights"
  };
}

export async function fetchAmadeusFlightOptions(
  originQuery: string,
  destinationQuery: string,
  departureDate: string,
  adults = 1
): Promise<ItineraryItem[]> {
  try {
    const token = await fetchAccessToken();
    if (!token) {
      return [];
    }

    const [originCode, destinationCode] = await Promise.all([
      resolveIataCode(originQuery, token),
      resolveIataCode(destinationQuery, token)
    ]);

    if (!originCode || !destinationCode) {
      return [];
    }

    const url = new URL(`${getBaseUrl()}/v2/shopping/flight-offers`);
    url.searchParams.set("originLocationCode", originCode);
    url.searchParams.set("destinationLocationCode", destinationCode);
    url.searchParams.set("departureDate", departureDate);
    url.searchParams.set("adults", String(Math.max(1, adults)));
    url.searchParams.set("max", "3");
    url.searchParams.set("currencyCode", "USD");

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) {
      return [];
    }

    const data = (await response.json()) as AmadeusFlightOffersResponse;
    const offers = data.data ?? [];

    return offers
      .map((offer) => toFlightItem(offer, originCode, destinationCode))
      .filter((item): item is ItineraryItem => Boolean(item));
  } catch {
    return [];
  }
}
