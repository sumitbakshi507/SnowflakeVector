# AI Travel Itinerary

Monorepo scaffold for a web-first AI travel itinerary application.

## Workspaces
- `apps/api`: Express + TypeScript API for itinerary generation orchestration.
- `apps/web`: React + Vite frontend for trip input and itinerary rendering.

## Quick Start
1. Install dependencies:
   - `npm install`
2. Start API:
   - `npm run dev:api`
3. Start web app:
   - `npm run dev:web`

## Optional Live Flights (Amadeus)
Add these variables in `apps/api/.env` to enable live flight options:
- `AMADEUS_BASE_URL=https://test.api.amadeus.com`
- `AMADEUS_CLIENT_ID=...`
- `AMADEUS_CLIENT_SECRET=...`

Without these values, the API automatically uses fallback flight links.

## Plan Documents
All planning artifacts are in `plans/`.
