# Testing and Verification Plan

## Goal
Ensure itinerary quality, correctness, resilience, and performance before and after launch.

## Test Layers
- Unit tests:
  - provider adapter normalization
  - schema validators
  - fallback policy logic
- Integration tests:
  - provider adapter to orchestration wiring
  - cache behavior and TTL expiry
- End-to-end tests:
  - user input to itinerary render
  - provider failure and degraded mode behavior

## Required Scenarios
- Short-haul flight route with hotel and attractions.
- Train-favored route where train is preferred over flight.
- Mixed-mode city route with taxi estimates and weather impact.

## Data Quality Checks
- All items include source and freshness fields.
- Date sequencing is valid for all daily activities.
- Confidence labels align with data origin.

## Performance Gates
- p95 itinerary generation under 6 seconds with warm cache.
- graceful degradation under provider timeout conditions.

## Release Criteria
- No critical schema validation failures in CI.
- E2E pass rate above 95 percent.
- Error budget and quota alerts configured.
