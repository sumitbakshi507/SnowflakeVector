import type { ItineraryItem } from "../types/itinerary.js";

interface DailyWeatherResponse {
  daily?: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
}

function addDays(startDate: string, days: number): string {
  const start = new Date(`${startDate}T00:00:00.000Z`);
  start.setUTCDate(start.getUTCDate() + days);
  return start.toISOString().slice(0, 10);
}

export async function fetchWeatherForecast(
  latitude: number,
  longitude: number,
  startDate: string,
  dayCount: number
): Promise<ItineraryItem[]> {
  const endDate = addDays(startDate, Math.max(dayCount - 1, 0));
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", latitude.toString());
  url.searchParams.set("longitude", longitude.toString());
  url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min");
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("start_date", startDate);
  url.searchParams.set("end_date", endDate);

  const response = await fetch(url);
  if (!response.ok) {
    return [];
  }

  const data = (await response.json()) as DailyWeatherResponse;
  const dates = data.daily?.time ?? [];
  const maxes = data.daily?.temperature_2m_max ?? [];
  const mins = data.daily?.temperature_2m_min ?? [];

  return dates.map((date, index) => ({
    title: `Weather on ${date}: ${Math.round(mins[index] ?? 0)}C to ${Math.round(maxes[index] ?? 0)}C`,
    source: "open-meteo",
    sourceType: "api",
    confidence: "verified",
    fetchedAt: new Date().toISOString(),
    description: "Daily forecast from Open-Meteo"
  }));
}
