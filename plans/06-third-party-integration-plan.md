# Third-Party Integration Plan (Free-Tier First)

## Integration Principles
- Use official APIs and approved affiliate programs.
- Avoid scraping and non-compliant collection.
- Provide source attribution and freshness timestamps.

## Domain Integrations
- Flights:
  - Primary: Amadeus self-service (where available)
  - Fallback: metasearch links
- Trains:
  - Primary: Rome2Rio or regional open transit data
  - Fallback: route-level suggestions and external linkouts
- Taxi and local transport:
  - Primary: maps routing API and distance-based estimate logic
  - Fallback: estimated price range by city factor
- Hotels:
  - Primary: Booking/Expedia affiliate links
  - Fallback: curated suggestions with explicit estimate labels
- Places and attractions:
  - Primary: Google Places
  - Fallback: OSM Overpass
- Weather:
  - Primary: Open-Meteo

## Adapter Standard
- Input: normalized trip context
- Output: canonical provider payload with `source`, `fetchedAt`, `confidence`, `rawRef`
- Errors: standardized categories (`timeout`, `rate_limited`, `unavailable`, `invalid_response`)

## Quota and Cost Control
- Cache hot routes and geocodes.
- Retry with exponential backoff for transient errors.
- Disable expensive provider features behind feature flags.
