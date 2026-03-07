## Plan: AI Travel Itinerary MVP

Build a web-first AI itinerary planner with a mobile-ready backend in 1-2 months, using OpenAI for itinerary composition and only official/free-tier APIs plus affiliate links (no scraping). Prioritize global best-effort coverage with graceful fallbacks when transport/hotel suppliers are region-limited.

**Steps**
1. Phase 1: Product and data-contract foundation
1. Define itinerary response contract used across all providers: trip summary, day-wise plan, flight/train options, taxi estimate ranges, hotel suggestions, attractions, weather snapshot, source links, and freshness timestamps.
1. Define confidence and provenance fields per section so UI can show "verified via API" vs "estimated/fallback". *depends on previous step*
1. Create provider capability matrix by region (global baseline + regional strengths) and map each itinerary section to primary provider and fallback provider. *parallel with next step*
1. Draft prompt and tool orchestration design for OpenAI: constrained JSON output, budget mode, and fallback mode when one or more provider responses are missing. *parallel with previous step*

1. Phase 2: Backend MVP (mobile-ready API)
1. Initialize backend service and environment config management for API keys, rate limits, and feature flags.
1. Implement normalized provider clients (adapters) for: flights, trains, maps/geocoding, places, hotels affiliate, weather, and taxi estimate logic. *depends on Phase 1*
1. Implement itinerary orchestration endpoint: receives user trip inputs, fetches provider data concurrently, asks OpenAI to synthesize itinerary, validates schema, applies fallback rules, and returns final payload. *depends on previous step*
1. Add response caching (short TTL for prices, longer TTL for attractions) and request idempotency to control cost and latency.
1. Add observability: request tracing, provider error classification, and per-provider quota telemetry.

1. Phase 3: Frontend MVP (web)
1. Build input flow for from-location, destination, tentative dates, and number of days with validation and geocoding assistance.
1. Build itinerary result UI with clear sectioning: flights/trains, local transport, hotels, places to visit, daily schedule, weather, and "book/view" external links.
1. Surface trust indicators (last updated time, confidence labels, source provider badges) and explicit disclaimers for estimated prices.
1. Add iterative refinement controls: regenerate with preferences (budget, pace, family/business, interests) without re-entering all trip inputs.

1. Phase 4: Hardening and release readiness
1. Implement auth and saved itineraries (web-first account model, mobile-ready token flow).
1. Add guardrails for OpenAI output (schema validation, banned hallucination patterns, missing-data recovery).
1. Add policy-compliant affiliate-only booking flow (no direct booking claims, no scraping).
1. Run end-to-end and load tests, tune caching and concurrency, and finalize deployment pipeline.

1. Phase 5: Post-MVP expansion (after launch)
1. Add region-optimized provider packs (for stronger train/taxi coverage in India/EU/SE Asia).
1. Add user feedback loop and itinerary quality scoring to improve prompts/ranking.
1. Prepare mobile clients using the same backend contracts.

**Relevant files**
- `c:/Source/travel/README.md` — product scope, setup, and architecture overview for contributors.
- `c:/Source/travel/docs/api-contract.md` — canonical request/response schema and confidence/provenance fields.
- `c:/Source/travel/docs/provider-matrix.md` — primary/fallback provider mapping by region and feature.
- `c:/Source/travel/apps/web/*` — web input/result UX and itinerary rendering.
- `c:/Source/travel/apps/api/src/config/*` — env vars, feature flags, and quota settings.
- `c:/Source/travel/apps/api/src/providers/flights/*` — flight adapter and normalization.
- `c:/Source/travel/apps/api/src/providers/trains/*` — train adapter and normalization.
- `c:/Source/travel/apps/api/src/providers/hotels/*` — hotel affiliate adapter and normalization.
- `c:/Source/travel/apps/api/src/providers/places/*` — places/attractions adapter and ranking.
- `c:/Source/travel/apps/api/src/providers/maps/*` — geocoding/routing adapter.
- `c:/Source/travel/apps/api/src/providers/weather/*` — weather enrichment.
- `c:/Source/travel/apps/api/src/services/itineraryService.*` — orchestration flow and fallback logic.
- `c:/Source/travel/apps/api/src/services/aiPlannerService.*` — OpenAI prompting, schema enforcement, retry policy.
- `c:/Source/travel/apps/api/src/routes/itinerary.*` — generate/refine itinerary endpoints.
- `c:/Source/travel/apps/api/src/cache/*` — TTL policy and cache keys.
- `c:/Source/travel/apps/api/tests/*` — provider mocks, contract tests, e2e tests.

**Verification**
1. Contract tests: ensure all provider adapters normalize to the canonical schema and always set provenance/confidence.
1. E2E test scenarios: short-haul flight route, train-preferred route, and mixed-mode city route; confirm each includes transport, hotels, and attractions.
1. Freshness checks: itinerary payload includes timestamps and stale-data flags; verify refresh behavior when cache expires.
1. Failure-mode tests: simulate provider timeout/rate-limit and confirm graceful fallback with actionable external links.
1. AI-output validation tests: reject malformed JSON and hallucinated entities not present in provider responses.
1. Performance target: p95 itinerary generation under 6 seconds with cached geocoding and places data.

**Decisions**
- Build first release as web app with backend designed for future mobile clients.
- Use OpenAI as the itinerary generation engine.
- Use official APIs/free tiers and affiliate links only; scraping is explicitly excluded.
- Target global best-effort coverage, with transparent confidence/fallback behavior in lower-coverage regions.
- Delivery target is a usable MVP in 1-2 months.

**Further Considerations**
1. Recommended provider baseline for your constraints:
1. Flights: Amadeus self-service (where available) with metasearch link fallback.
1. Trains: Rome2Rio/OpenTripPlanner route-level fallback when live fare APIs are unavailable.
1. Hotels: Booking/Expedia affiliate inventory links rather than direct pricing claims.
1. Places: Google Places primary, OSM/Overpass fallback.
1. Maps and geocoding: Mapbox or HERE primary, Nominatim fallback with throttling.
1. Weather: Open-Meteo for zero-key low-friction coverage.
