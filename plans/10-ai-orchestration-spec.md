# AI Orchestration Spec - Itinerary Composer

## Objective
Compose a day-wise itinerary from normalized provider data using OpenAI with strict schema output.

## Pipeline
1. Validate user request.
2. Geocode origin and destination.
3. Fetch provider data in parallel (flights, trains, hotels, places, weather, local transit).
4. Normalize and score provider results.
5. Build AI prompt with only normalized facts.
6. Generate constrained JSON itinerary.
7. Validate response schema.
8. Run post-checks (date ordering, source/confidence presence, minimum coverage).
9. Return response or fallback payload.

## Prompting Rules
- System prompt defines role: travel planner with factual grounding.
- AI may only use provided facts and may not invent provider-specific identifiers.
- If key data is missing, AI must mark entries as estimated/fallback.
- Output must be pure JSON matching v1 schema.

## Model Strategy
- Default model: OpenAI cost-efficient model for MVP.
- Retry strategy:
  - Retry once on transient failure.
  - Retry with simplified prompt on validation failure.
- Timeout budget should leave room for fallback response composition.

## Guardrails
- Reject output missing required top-level fields.
- Reject activities outside trip date bounds.
- Reject items without source and confidence metadata.
- Reject hallucinated entities not present in normalized provider sets unless explicitly estimated.

## Observability
Capture per request:
- Provider latency and status.
- Token usage and model latency.
- Validation pass/fail reason.
- Final coverage mode (`full|partial|fallback`).

## Deterministic Fallback
If AI fails after retries, return deterministic template using provider data only:
- Top transport option per mode.
- Top 3 hotels by rating/value.
- Top 5 places by relevance.
- Basic day split based on trip length.
