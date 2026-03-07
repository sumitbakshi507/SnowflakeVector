export interface GenerateItineraryRequest {
  origin: string;
  destination: string;
  tentativeStartDate: string;
  tentativeDays: number;
}

export interface LocationSuggestion {
  displayName: string;
  lat: number;
  lon: number;
  country?: string;
}

export interface ItineraryItem {
  title: string;
  description?: string;
  price?: {
    amount: number;
    currency: string;
  };
  sourceType: "api" | "affiliate" | "estimated" | "fallback";
  source: string;
  confidence: "verified" | "estimated" | "fallback";
  fetchedAt: string;
  link?: string;
}

export interface GenerateItineraryResponse {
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
