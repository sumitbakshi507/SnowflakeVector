import "dotenv/config";
import cors from "cors";
import express from "express";
import { itineraryRouter } from "./routes/itinerary.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api", itineraryRouter);

app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
