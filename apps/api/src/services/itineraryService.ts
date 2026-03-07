import { z } from "zod";
import { composeItinerary } from "./aiPlannerService.js";

export const generateItineraryInputSchema = z.object({
  origin: z.string().min(2),
  destination: z.string().min(2),
  tentativeStartDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  tentativeDays: z.number().int().min(1).max(30)
});

export async function generateItinerary(payload: unknown, requestId: string) {
  const parsed = generateItineraryInputSchema.parse(payload);
  return composeItinerary(parsed, requestId);
}
