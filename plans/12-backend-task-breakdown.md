# Backend Task Breakdown (Phase 2)

## Sprint 1: Foundation
- Create API workspace (`apps/api`) with TypeScript and Express.
- Add environment loader and runtime validation.
- Add health check endpoint (`GET /health`).
- Add request/response schema package setup (Zod).
- Add lint and test scripts.

## Sprint 2: Contract and Core Endpoint
- Implement `POST /generate-itinerary` route.
- Add input validation using API contract v1.
- Define canonical response types for transport, hotels, places, weather.
- Add standardized error responses and request id propagation.
- Add unit tests for validators and route error paths.

## Sprint 3: Provider Adapter Layer
- Create adapters for flights, trains, hotels, places, maps, weather.
- Normalize each adapter output into canonical shape.
- Add provider status flags (`ok|partial|empty|failed`).
- Add timeout and retry strategy per adapter.
- Add fallback trigger mapping.

## Sprint 4: AI Orchestration
- Implement itinerary composition service with OpenAI.
- Constrain model output to JSON and schema-validate.
- Add guardrails for missing provenance/confidence fields.
- Add deterministic fallback when AI output fails validation.
- Add unit tests for successful and degraded AI paths.

## Sprint 5: Reliability and Observability
- Add in-memory cache abstraction with TTL policy.
- Add provider latency and failure metrics.
- Add request logs with error category and correlation ID.
- Add contract tests for adapter normalization.
- Add integration tests for partial/fallback coverage modes.

## Exit Criteria
- Endpoint returns contract-valid payloads in happy and degraded paths.
- p95 latency target is met with warm cache.
- Minimum fallback payload guarantees transport, hotels, and places.
