import { useState } from "react";
import { generateItinerary } from "./api";
import type { GenerateItineraryRequest, GenerateItineraryResponse, ItineraryItem } from "./types";

const initialForm: GenerateItineraryRequest = {
  origin: "",
  destination: "",
  tentativeStartDate: "",
  tentativeDays: 3
};

export default function App() {
  const [form, setForm] = useState<GenerateItineraryRequest>(initialForm);
  const [data, setData] = useState<GenerateItineraryResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await generateItinerary(form);
      setData(result);
    } catch {
      setError("Could not generate itinerary. Check API and try again.");
    } finally {
      setLoading(false);
    }
  }

  function renderItem(item: ItineraryItem) {
    return (
      <li key={`${item.title}-${item.fetchedAt}`} className="result-item">
        <div className="result-item-header">
          <strong>{item.title}</strong>
          <div className="badge-row">
            <span className="badge badge-source">{item.source}</span>
            <span className={`badge badge-confidence badge-${item.confidence}`}>{item.confidence}</span>
          </div>
        </div>
        {item.description ? <p className="muted">{item.description}</p> : null}
        {item.link ? (
          <a href={item.link} target="_blank" rel="noreferrer" className="item-link">
            View source
          </a>
        ) : null}
      </li>
    );
  }

  return (
    <main className="container">
      <h1>AI Travel Itinerary</h1>

      <form onSubmit={onSubmit} className="card grid">
        <label>
          Origin
          <input
            value={form.origin}
            onChange={(e) => setForm({ ...form, origin: e.target.value })}
            required
          />
        </label>

        <label>
          Destination
          <input
            value={form.destination}
            onChange={(e) => setForm({ ...form, destination: e.target.value })}
            required
          />
        </label>

        <label>
          Tentative Date
          <input
            type="date"
            value={form.tentativeStartDate}
            onChange={(e) => setForm({ ...form, tentativeStartDate: e.target.value })}
            required
          />
        </label>

        <label>
          Days
          <input
            type="number"
            min={1}
            max={30}
            value={form.tentativeDays}
            onChange={(e) => setForm({ ...form, tentativeDays: Number(e.target.value) })}
            required
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Generating..." : "Generate Itinerary"}
        </button>
      </form>

      {error ? <p className="error">{error}</p> : null}

      {data ? (
        <section className="card">
          <h2>{data.tripSummary.title}</h2>
          <p>{data.tripSummary.overview}</p>
          <p>Coverage: {data.metadata.sourceCoverage}</p>
          {data.metadata.warnings.length > 0 ? (
            <ul className="warning-list">
              {data.metadata.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          ) : null}

          <h3>Flights</h3>
          <ul className="result-list">{data.transport.flights.map(renderItem)}</ul>

          <h3>Trains</h3>
          <ul className="result-list">{data.transport.trains.map(renderItem)}</ul>

          <h3>Taxi</h3>
          <ul className="result-list">{data.transport.taxiEstimates.map(renderItem)}</ul>

          <h3>Hotels</h3>
          <ul className="result-list">{data.hotels.map(renderItem)}</ul>

          <h3>Places</h3>
          <ul className="result-list">{data.placesToVisit.map(renderItem)}</ul>

          <h3>Weather</h3>
          <ul className="result-list">{data.weather.map(renderItem)}</ul>

          <h3>Day-wise Plan</h3>
          <div className="day-grid">
            {data.dailyPlan.map((day) => (
              <article key={day.day} className="day-card">
                <h4>Day {day.day}</h4>
                <p className="muted">{day.date}</p>
                <ul className="result-list">{day.activities.map(renderItem)}</ul>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
