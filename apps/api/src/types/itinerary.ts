export type Confidence = "verified" | "estimated" | "fallback";

export interface Provenance {
  source: string;
  sourceType: "api" | "affiliate" | "estimated" | "fallback";
  confidence: Confidence;
  fetchedAt: string;
}

export interface ItineraryItem extends Provenance {
  title: string;
  description?: string;
  price?: {
    amount: number;
    currency: string;
  };
  link?: string;
}

export interface GenerateItineraryRequest {
  origin: string;
  destination: string;
  tentativeStartDate: string;
  tentativeDays: number;
}

export interface GenerateItineraryResponse {
  requestId: string;
  generatedAt: string;
  tripSummary: {
    title: string;
    overview: string;
  };
  transport: {
    flights: ItineraryItem[];
    trains: ItineraryItem[];
    taxiEstimates: ItineraryItem[];
  };
  hotels: ItineraryItem[];
  placesToVisit: ItineraryItem[];
  weather: ItineraryItem[];
  dailyPlan: Array<{
    day: number;
    date: string;
    activities: ItineraryItem[];
  }>;
  metadata: {
    sourceCoverage: "full" | "partial" | "fallback";
    warnings: string[];
  };
}
