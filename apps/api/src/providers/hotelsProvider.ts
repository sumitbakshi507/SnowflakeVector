import type { ItineraryItem } from "../types/itinerary.js";

interface HotelsInput {
  destination: string;
  checkIn: string;
  nights: number;
  adults?: number;
}

function addDays(startDate: string, days: number): string {
  const start = new Date(`${startDate}T00:00:00.000Z`);
  start.setUTCDate(start.getUTCDate() + days);
  return start.toISOString().slice(0, 10);
}

function buildBookingSearchUrl(destination: string, checkIn: string, checkOut: string, adults: number): string {
  const url = new URL("https://www.booking.com/searchresults.en-gb.html");
  url.searchParams.set("ss", destination);
  url.searchParams.set("checkin", checkIn);
  url.searchParams.set("checkout", checkOut);
  url.searchParams.set("group_adults", adults.toString());
  url.searchParams.set("no_rooms", "1");
  url.searchParams.set("group_children", "0");
  return url.toString();
}

export async function fetchHotelAffiliateOptions(input: HotelsInput): Promise<ItineraryItem[]> {
  const nights = Math.max(1, Math.min(input.nights, 14));
  const adults = Math.max(1, input.adults ?? 1);
  const checkOut = addDays(input.checkIn, nights);
  const bookingUrl = buildBookingSearchUrl(input.destination, input.checkIn, checkOut, adults);

  return [
    {
      title: `Top-rated hotels in ${input.destination}`,
      description: `Check-in ${input.checkIn}, check-out ${checkOut}`,
      source: "booking-affiliate",
      sourceType: "affiliate",
      confidence: "verified",
      fetchedAt: new Date().toISOString(),
      link: bookingUrl
    },
    {
      title: `Budget hotels in ${input.destination}`,
      description: `Best-value options for ${nights} night(s)`,
      source: "booking-affiliate",
      sourceType: "affiliate",
      confidence: "verified",
      fetchedAt: new Date().toISOString(),
      link: `${bookingUrl}&nflt=price%3DINR-min-5000-1`
    },
    {
      title: `Family-friendly stays in ${input.destination}`,
      description: "Filter listings by review score and amenities",
      source: "booking-affiliate",
      sourceType: "affiliate",
      confidence: "verified",
      fetchedAt: new Date().toISOString(),
      link: `${bookingUrl}&nflt=review_score%3D80`
    }
  ];
}
