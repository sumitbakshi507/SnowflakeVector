import type { GenerateItineraryRequest, GenerateItineraryResponse } from "./types";

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

export async function generateItinerary(payload: GenerateItineraryRequest): Promise<GenerateItineraryResponse> {
  const response = await fetch(`${baseUrl}/api/generate-itinerary`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Failed to generate itinerary");
  }

  return response.json() as Promise<GenerateItineraryResponse>;
}
