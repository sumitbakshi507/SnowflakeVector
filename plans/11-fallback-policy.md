# Fallback Policy - Provider and AI Degradation

## Goals
- Keep itinerary generation available during provider/API failures.
- Be explicit when data is estimated or stale.
- Avoid blank responses.

## Coverage Modes
- `full`: all critical domains available.
- `partial`: one or more domains missing, compensated with fallback.
- `fallback`: major provider gaps, deterministic itinerary returned.

## Provider Failure Handling
1. Retry transient failures with exponential backoff.
2. If still failing, use cache if within staleness threshold.
3. If no cache, use fallback source for that domain.
4. If no fallback source, return estimated section with clear warning.

## AI Failure Handling
1. Retry once with compact prompt.
2. If schema fails, enforce repair pass with strict validator hints.
3. If still failing, switch to deterministic non-AI template.

## User-Facing Transparency
- Each item displays one of: `verified`, `estimated`, `fallback`.
- Show last data fetch timestamp.
- Show clear banner when operating in partial/fallback mode.

## Staleness Thresholds
- Flight/train options: 30-120 minutes
- Hotels: 6-12 hours
- Places: 24-72 hours
- Weather: 3-6 hours

## Release Gate
Do not release if fallback mode cannot produce minimum output:
- At least one transport suggestion
- At least one hotel option
- At least three places to visit
- Complete day-wise schedule skeleton
