# Phase 1 - Product and Data Contract Foundation

## Objective
Define the contract, provider strategy, and AI orchestration rules before coding integrations.

## Tasks
- Create canonical itinerary schema.
- Define provenance and confidence fields for each section.
- Create provider capability matrix by region and domain.
- Define prompt contract for OpenAI constrained JSON output.
- Define fallback policy for partial provider failures.

## Deliverables
- `docs/api-contract.md`
- `docs/provider-matrix.md`
- `docs/ai-orchestration-spec.md`
- `docs/fallback-policy.md`

## Acceptance Criteria
- Contract includes trip summary, day plan, transport, local transit, hotels, attractions, weather, source links, and freshness timestamp.
- Confidence model is explicit (`verified`, `estimated`, `fallback`).
- Provider matrix has primary and fallback provider for each domain.
- AI response validates against schema in test fixtures.

## Risks and Mitigations
- Risk: contract churn delays backend work.
- Mitigation: freeze v1 schema after review and version changes (`v1`, `v1.1`).

## Estimated Duration
- 5 to 7 days
