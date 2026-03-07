import { Router } from "express";
import { searchOpenSourceLocations } from "../providers/locationProvider.js";

export const locationsRouter = Router();

locationsRouter.get("/locations", async (req, res) => {
  const query = typeof req.query.query === "string" ? req.query.query : "";

  if (query.trim().length < 2) {
    res.status(200).json({ suggestions: [] });
    return;
  }

  const suggestions = await searchOpenSourceLocations(query);
  res.status(200).json({ suggestions });
});
