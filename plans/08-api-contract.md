# API Contract v1 - AI Travel Itinerary

## Endpoint
- Method: `POST`
- Path: `/generate-itinerary`

## Request Schema
```json
{
  "origin": {
    "city": "string",
    "country": "string",
    "lat": 0,
    "lng": 0
  },
  "destination": {
    "city": "string",
    "country": "string",
    "lat": 0,
    "lng": 0
  },
  "tentativeStartDate": "YYYY-MM-DD",
  "tentativeDays": 1,
  "travelers": 1,
  "budgetLevel": "low|mid|high",
  "preferences": {
    "pace": "relaxed|balanced|packed",
    "interests": ["culture", "nature", "food"],
    "transportPriority": "fastest|cheapest|balanced"
  },
  "currency": "USD",
  "locale": "en-US"
}
```

## Response Schema
```json
{
  "requestId": "string",
  "generatedAt": "ISO-8601",
  "tripSummary": {
    "title": "string",
    "overview": "string",
    "totalEstimatedCost": {
      "amount": 0,
      "currency": "string",
      "rangeLow": 0,
      "rangeHigh": 0
    }
  },
  "transport": {
    "flights": [],
    "trains": [],
    "localTransit": [],
    "taxiEstimates": []
  },
  "hotels": [],
  "placesToVisit": [],
  "dailyPlan": [],
  "weather": [],
  "links": {
    "flightBooking": [],
    "hotelBooking": [],
    "maps": []
  },
  "metadata": {
    "sourceCoverage": "full|partial|fallback",
    "freshness": {
      "fetchedAt": "ISO-8601",
      "maxAgeMinutes": 0
    },
    "warnings": []
  }
}
```

## Item-Level Provenance
Every returned item in flights, trains, taxis, hotels, places, and daily activities must include:
```json
{
  "source": "provider-name",
  "sourceType": "api|affiliate|estimated|fallback",
  "confidence": "verified|estimated|fallback",
  "fetchedAt": "ISO-8601"
}
```

## Required Validation Rules
- `tentativeDays` must be between 1 and 30.
- Dates must be valid ISO date strings.
- `origin` and `destination` cannot be the same normalized location.
- Response must include at least one transport option (`flights` or `trains` or `localTransit`).
- Response must include at least one hotel suggestion and at least three places.
- If an item is estimated, `confidence` must be `estimated` or `fallback`.

## Error Contract
```json
{
  "requestId": "string",
  "error": {
    "code": "VALIDATION_ERROR|PROVIDER_TIMEOUT|RATE_LIMITED|UPSTREAM_UNAVAILABLE|INTERNAL_ERROR",
    "message": "string",
    "retryable": true,
    "details": []
  }
}
```

## Versioning
- Current version: `v1`
- Backward-compatible additions are allowed.
- Breaking changes require `v2` route namespace.
