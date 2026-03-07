import { Router } from "express";
import { ZodError } from "zod";
import { generateItinerary } from "../services/itineraryService.js";

export const itineraryRouter = Router();

itineraryRouter.post("/generate-itinerary", async (req, res) => {
  const requestId = req.header("x-request-id") ?? crypto.randomUUID();

  try {
    const result = await generateItinerary(req.body, requestId);
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        requestId,
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request payload",
          retryable: false,
          details: error.errors
        }
      });
      return;
    }

    res.status(500).json({
      requestId,
      error: {
        code: "INTERNAL_ERROR",
        message: "Unable to generate itinerary",
        retryable: true,
        details: []
      }
    });
  }
});
