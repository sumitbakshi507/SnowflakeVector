# Provider Matrix - Global Best-Effort (No Scraping)

## Policy
- Use official APIs and affiliate links only.
- No scraping.
- Always include fallback behavior for quota and regional gaps.

## Provider Mapping
| Domain | Primary | Fallback | Notes |
|---|---|---|---|
| Flights | Amadeus Self-Service | Metasearch links (Google Flights/Skyscanner search URL) | Availability varies by region and free-tier quotas |
| Trains | Rome2Rio or regional open transit data | Route suggestion + external linkout | Train pricing is region-limited |
| Taxi/Local Transit | Map routing API + distance/time estimate | City factor fare range model | No direct Uber/Lyft booking API dependence |
| Hotels | Booking/Expedia affiliate links | Curated listing with clear estimate labels | Affiliate links are policy-safe for MVP |
| Places | Google Places | OSM Overpass | Keep source badges in UI |
| Maps/Geocoding | Mapbox or HERE | Nominatim | Throttle Nominatim usage |
| Weather | Open-Meteo | Secondary weather API | Open-Meteo is no-key and reliable |

## Region Guidance
- North America: strong flights/hotels/places coverage.
- Europe: stronger train coverage with open-data options.
- India/SE Asia: expect more fallback for train/taxi detail unless local partners are added.

## Adapter Output Standard
Each adapter returns:
- `items`: normalized result list
- `status`: `ok|partial|empty|failed`
- `source`: provider name
- `fetchedAt`: ISO timestamp
- `errors`: normalized error list

## Fallback Triggers
- Timeout > configured threshold.
- HTTP 429 or quota exceeded.
- Empty response for valid query.
- Schema mismatch in provider payload.
