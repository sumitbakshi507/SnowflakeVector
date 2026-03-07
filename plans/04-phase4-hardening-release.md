# Phase 4 - Hardening and Release Readiness

## Objective
Make the MVP production-safe with auth, resilience, and release controls.

## Tasks
- Add authentication and saved itineraries.
- Add AI guardrails:
  - strict schema enforcement
  - malformed output rejection
  - missing-data recovery
- Add policy-compliant affiliate flow.
- Add error handling UX for provider outages.
- Add deployment pipeline and runtime monitoring.

## Deliverables
- Auth and persistence modules
- Guardrail checks in itinerary pipeline
- Release checklist and runbooks

## Acceptance Criteria
- Users can save and retrieve itineraries.
- System never returns invalid JSON payloads.
- Provider outage does not break full response.
- Monitoring includes latency, errors, and quota trends.

## Risks and Mitigations
- Risk: hallucinated entities in AI output.
- Mitigation: only allow entities present in provider response sets unless flagged estimated.

## Estimated Duration
- 1 to 1.5 weeks
