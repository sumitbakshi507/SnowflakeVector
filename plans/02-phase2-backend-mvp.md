# Phase 2 - Backend MVP (Mobile-Ready API)

## Objective
Implement API orchestration that gathers provider data, composes itinerary with OpenAI, and returns validated response.

## Tasks
- Initialize backend app structure and env configuration.
- Implement provider adapters:
  - Flights
  - Trains
  - Hotels (affiliate-based)
  - Places and attractions
  - Maps and geocoding
  - Weather
  - Taxi estimate logic
- Implement `POST /generate-itinerary` endpoint.
- Add schema validation for request and response.
- Add caching strategy and rate-limit safeguards.
- Add telemetry for provider failures and quotas.

## Deliverables
- `apps/api/src/routes/itinerary.*`
- `apps/api/src/services/itineraryService.*`
- `apps/api/src/services/aiPlannerService.*`
- `apps/api/src/providers/*`
- `apps/api/src/cache/*`

## Acceptance Criteria
- Endpoint returns valid schema for happy path and degraded path.
- Fallbacks activate when a provider fails.
- Payload includes source metadata and timestamps.
- p95 response time is under 6 seconds with warm cache.

## Risks and Mitigations
- Risk: third-party quota/rate-limit instability.
- Mitigation: per-provider circuit breaker plus cached fallback payloads.

## Estimated Duration
- 2 to 3 weeks
