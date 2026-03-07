# Phase 3 - Frontend MVP (Web)

## Objective
Ship a complete input-to-itinerary experience with transparency and refinement controls.

## Tasks
- Build trip input form:
  - Origin
  - Destination
  - Tentative date
  - Number of days
- Add form validation and geocoding assist.
- Build itinerary display sections:
  - Flights and trains
  - Local transport and taxi estimates
  - Hotels
  - Places to visit
  - Day-wise schedule
  - Weather context
- Show trust indicators and freshness labels.
- Add regenerate/refine controls (budget, pace, interests).

## Deliverables
- `apps/web/*`
- `apps/web/components/itinerary/*`
- `apps/web/components/input/*`

## Acceptance Criteria
- User can generate itinerary without manual page refresh.
- UI distinguishes verified vs estimated entries.
- External booking or provider links are clickable and safe.
- Mobile layout is responsive.

## Risks and Mitigations
- Risk: overwhelming itinerary layout on small screens.
- Mitigation: sectioned cards with progressive disclosure.

## Estimated Duration
- 1.5 to 2 weeks
