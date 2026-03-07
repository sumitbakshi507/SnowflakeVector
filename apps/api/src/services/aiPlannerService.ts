import type { GenerateItineraryRequest, GenerateItineraryResponse, ItineraryItem } from "../types/itinerary.js";
import { fetchAmadeusFlightOptions } from "../providers/amadeusFlightProvider.js";
import { geocodeLocation } from "../providers/geocodingProvider.js";
import { fetchHotelAffiliateOptions } from "../providers/hotelsProvider.js";
import { fetchNearbyPlaces } from "../providers/placesProvider.js";
import { fetchWeatherForecast } from "../providers/weatherProvider.js";

function baseItem(title: string, source: string, sourceType: ItineraryItem["sourceType"], confidence: ItineraryItem["confidence"], link?: string): ItineraryItem {
  return {
    title,
    source,
    sourceType,
    confidence,
    fetchedAt: new Date().toISOString(),
    link
  };
}

export async function composeItinerary(request: GenerateItineraryRequest, requestId: string): Promise<GenerateItineraryResponse> {
  const generatedAt = new Date().toISOString();
  const days = Math.max(1, Math.min(request.tentativeDays, 14));
  const fallbackWarnings: string[] = [];

  const fallbackFlight = baseItem(
    `Flight option: ${request.origin} to ${request.destination}`,
    "amadeus",
    "fallback",
    "fallback",
    "https://www.google.com/travel/flights"
  );

  const liveFlights = await fetchAmadeusFlightOptions(
    request.origin,
    request.destination,
    request.tentativeStartDate,
    1
  );

  const flights = liveFlights.length > 0 ? liveFlights : [fallbackFlight];
  if (liveFlights.length === 0) {
    fallbackWarnings.push("Live flights provider unavailable; using fallback flight link.");
  }

  const train = baseItem(
    `Train option: ${request.origin} to ${request.destination}`,
    "rome2rio",
    "fallback",
    "fallback",
    "https://www.rome2rio.com/"
  );

  const taxi = baseItem(
    `Airport to hotel taxi estimate in ${request.destination}`,
    "maps-estimator",
    "estimated",
    "estimated"
  );

  const liveHotels = await fetchHotelAffiliateOptions({
    destination: request.destination,
    checkIn: request.tentativeStartDate,
    nights: days,
    adults: 1
  });

  const hotels = liveHotels.length > 0
    ? liveHotels
    : [
        baseItem(
          `Recommended stay in ${request.destination}`,
          "booking-affiliate",
          "affiliate",
          "estimated",
          "https://www.booking.com/"
        )
      ];

  if (liveHotels.length === 0) {
    fallbackWarnings.push("Live hotels affiliate options unavailable; using fallback hotel suggestion.");
  }

  const fallbackPlaces = [
    baseItem(`City center walk in ${request.destination}`, "google-places", "fallback", "fallback"),
    baseItem(`Top museum in ${request.destination}`, "google-places", "fallback", "fallback"),
    baseItem(`Evening food street in ${request.destination}`, "google-places", "fallback", "fallback")
  ];

  const geocode = await geocodeLocation(request.destination);
  const [livePlaces, liveWeather] = geocode
    ? await Promise.all([
        fetchNearbyPlaces(geocode.latitude, geocode.longitude),
        fetchWeatherForecast(geocode.latitude, geocode.longitude, request.tentativeStartDate, days)
      ])
    : [[], []];

  const places = livePlaces.length > 0 ? livePlaces : fallbackPlaces;
  if (livePlaces.length === 0) {
    fallbackWarnings.push("Live places provider unavailable; using fallback place suggestions.");
  }

  const weather = liveWeather.length > 0
    ? liveWeather
    : [
        baseItem(
          `Weather forecast unavailable for ${request.destination}; expect seasonal variation.`,
          "open-meteo",
          "fallback",
          "fallback"
        )
      ];

  if (liveWeather.length === 0) {
    fallbackWarnings.push("Live weather forecast unavailable; using fallback weather guidance.");
  }

  const dailyPlan = Array.from({ length: days }, (_, i) => ({
    day: i + 1,
    date: new Date(new Date(`${request.tentativeStartDate}T00:00:00.000Z`).getTime() + i * 86400000).toISOString().slice(0, 10),
    activities: [places[i % places.length]]
  }));

  const liveDomainCount = [
    liveFlights.length > 0,
    liveHotels.length > 0,
    livePlaces.length > 0,
    liveWeather.length > 0
  ].filter(Boolean).length;
  const sourceCoverage = liveDomainCount > 0 ? "partial" : "fallback";

  return {
    requestId,
    generatedAt,
    tripSummary: {
      title: `${request.destination} ${days}-day itinerary`,
      overview: `Starter itinerary for travel from ${request.origin} to ${request.destination}.`
    },
    transport: {
      flights,
      trains: [train],
      taxiEstimates: [taxi]
    },
    hotels,
    placesToVisit: places,
    dailyPlan,
    weather,
    metadata: {
      sourceCoverage,
      warnings: [
        "Trains and taxi are currently starter providers until live integrations are connected.",
        ...fallbackWarnings
      ]
    }
  };
}
