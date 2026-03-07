import { useEffect, useState } from "react";
import { generateItinerary, searchLocations } from "./api";
import type {
  GenerateItineraryRequest,
  GenerateItineraryResponse,
  ItineraryItem,
  LocationSuggestion
} from "./types";

const initialForm: GenerateItineraryRequest = {
  origin: "",
  destination: "",
  tentativeStartDate: "",
  tentativeDays: 3
};

function formatDateChip(date: Date): string {
  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
}

export default function App() {
  const [form, setForm] = useState<GenerateItineraryRequest>(initialForm);
  const [data, setData] = useState<GenerateItineraryResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [originOptions, setOriginOptions] = useState<LocationSuggestion[]>([]);
  const [destinationOptions, setDestinationOptions] = useState<LocationSuggestion[]>([]);
  const [originFocus, setOriginFocus] = useState(false);
  const [destinationFocus, setDestinationFocus] = useState(false);
  const [originActiveIndex, setOriginActiveIndex] = useState(-1);
  const [destinationActiveIndex, setDestinationActiveIndex] = useState(-1);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (form.origin.trim().length < 2) {
        setOriginOptions([]);
        setOriginActiveIndex(-1);
        return;
      }

      const options = await searchLocations(form.origin);
      setOriginOptions(options);
      setOriginActiveIndex(options.length > 0 ? 0 : -1);
    }, 300);

    return () => clearTimeout(timer);
  }, [form.origin]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (form.destination.trim().length < 2) {
        setDestinationOptions([]);
        setDestinationActiveIndex(-1);
        return;
      }

      const options = await searchLocations(form.destination);
      setDestinationOptions(options);
      setDestinationActiveIndex(options.length > 0 ? 0 : -1);
    }, 300);

    return () => clearTimeout(timer);
  }, [form.destination]);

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

  const transportCards = data ? [...data.transport.flights, ...data.transport.trains] : [];
  const dateStart = form.tentativeStartDate ? new Date(`${form.tentativeStartDate}T00:00:00`) : new Date();
  const dateChips = Array.from({ length: 7 }, (_, i) => {
    const current = new Date(dateStart);
    current.setDate(current.getDate() + i);
    return formatDateChip(current);
  });

  function renderItem(item: ItineraryItem) {
    return (
      <li key={`${item.title}-${item.fetchedAt}`} className="result-item">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <strong>{item.title}</strong>
          <div className="flex flex-wrap gap-2">
            <span className="badge border-sky-200 bg-sky-50 text-sky-700">{item.source}</span>
            <span
              className={`badge capitalize ${
                item.confidence === "verified"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : item.confidence === "estimated"
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              {item.confidence}
            </span>
          </div>
        </div>
        {item.description ? <p className="mt-1 text-sm text-slate-600">{item.description}</p> : null}
        {item.link ? (
          <a href={item.link} target="_blank" rel="noreferrer" className="mt-1 inline-block text-sm font-medium text-brand-700 hover:text-brand-600">
            View source
          </a>
        ) : null}
      </li>
    );
  }

  function renderTypeahead(
    label: "Origin" | "Destination",
    value: string,
    onChange: (value: string) => void,
    options: LocationSuggestion[],
    focused: boolean,
    setFocused: (focused: boolean) => void,
    activeIndex: number,
    setActiveIndex: (index: number) => void
  ) {
    function commitSelection(index: number) {
      const option = options[index];
      if (!option) {
        return;
      }

      onChange(option.displayName);
      setFocused(false);
    }

    return (
      <label className="field relative">
        <span className="sr-only">{label}</span>
        <input
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          onKeyDown={(e) => {
            if (!focused || options.length === 0) {
              return;
            }

            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIndex((activeIndex + 1) % options.length);
              return;
            }

            if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex((activeIndex - 1 + options.length) % options.length);
              return;
            }

            if (e.key === "Enter" && activeIndex >= 0) {
              e.preventDefault();
              commitSelection(activeIndex);
              return;
            }

            if (e.key === "Escape") {
              setFocused(false);
            }
          }}
          placeholder="Type city, airport, or place"
          className="field-input"
          required
        />

        {focused && options.length > 0 ? (
          <ul className="absolute left-0 right-0 top-full z-10 mt-1 max-h-56 overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
            {options.map((option, index) => (
              <li key={`${label}-${option.displayName}-${option.lat}-${option.lon}`}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => commitSelection(index)}
                  className={`w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 ${
                    index === activeIndex ? "bg-slate-100" : "hover:bg-slate-100"
                  }`}
                >
                  {option.displayName}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </label>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
          <div className="flex items-center gap-5">
            <h1 className="text-xl font-extrabold tracking-tight text-brand-700">tripcraft</h1>
            <nav className="hidden gap-4 text-sm text-slate-600 md:flex">
              <a className="font-semibold text-brand-700" href="#">Flights</a>
              <a href="#">Hotels</a>
              <a href="#">Trains</a>
              <a href="#">Cabs</a>
              <a href="#">More</a>
            </nav>
          </div>
          <button className="rounded-full border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700">
            Login
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-4 md:px-6 md:py-6">
        <form onSubmit={onSubmit} className="card grid gap-3 bg-slate-50 md:grid-cols-6">
          <div className="field md:col-span-2">
            <span className="text-xs uppercase tracking-wide text-slate-500">From</span>
            {renderTypeahead(
              "Origin",
              form.origin,
              (value) => setForm({ ...form, origin: value }),
              originOptions,
              originFocus,
              setOriginFocus,
              originActiveIndex,
              setOriginActiveIndex
            )}
          </div>

          <div className="field md:col-span-2">
            <span className="text-xs uppercase tracking-wide text-slate-500">To</span>
            {renderTypeahead(
              "Destination",
              form.destination,
              (value) => setForm({ ...form, destination: value }),
              destinationOptions,
              destinationFocus,
              setDestinationFocus,
              destinationActiveIndex,
              setDestinationActiveIndex
            )}
          </div>

          <label className="field md:col-span-1">
            <span className="text-xs uppercase tracking-wide text-slate-500">Depart</span>
            <input
              type="date"
              value={form.tentativeStartDate}
              onChange={(e) => setForm({ ...form, tentativeStartDate: e.target.value })}
              className="field-input"
              required
            />
          </label>

          <label className="field md:col-span-1">
            <span className="text-xs uppercase tracking-wide text-slate-500">Days</span>
            <input
              type="number"
              min={1}
              max={30}
              value={form.tentativeDays}
              onChange={(e) => setForm({ ...form, tentativeDays: Number(e.target.value) })}
              className="field-input"
              required
            />
          </label>

          <div className="md:col-span-5 flex flex-wrap gap-2 text-xs text-slate-600">
            <span className="rounded-full bg-white px-3 py-1 border border-slate-200">Regular Fare</span>
            <span className="rounded-full bg-white px-3 py-1 border border-slate-200">Student</span>
            <span className="rounded-full bg-white px-3 py-1 border border-slate-200">Senior Citizen</span>
            <span className="rounded-full bg-white px-3 py-1 border border-slate-200">Armed Forces</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="md:col-span-1 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-500 px-4 py-2.5 font-semibold text-white transition hover:from-brand-700 hover:to-indigo-600 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        {error ? <p className="mt-3 text-sm font-medium text-rose-700">{error}</p> : null}

        {data ? (
          <section className="mt-4 grid gap-4 lg:grid-cols-[280px,1fr]">
            <aside className="card h-fit">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Applied Filters</h3>
                <button className="text-xs font-semibold uppercase tracking-wide text-brand-700">Clear all</button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className="badge border-sky-200 bg-sky-50 text-sky-700">Nonstop</span>
                <span className="badge border-emerald-200 bg-emerald-50 text-emerald-700">Lowest fare</span>
              </div>

              <div className="mt-5 border-t border-slate-200 pt-4">
                <p className="text-sm font-semibold text-slate-800">Popular Filters</p>
                <ul className="mt-2 space-y-2 text-sm text-slate-600">
                  <li><input type="checkbox" checked readOnly className="mr-2" /> Non-stop flights</li>
                  <li><input type="checkbox" className="mr-2" /> Morning departures</li>
                  <li><input type="checkbox" className="mr-2" /> Refundable fares</li>
                  <li><input type="checkbox" className="mr-2" /> Nearby airports</li>
                </ul>
              </div>

              <div className="mt-5 border-t border-slate-200 pt-4 text-sm text-slate-600">
                <p className="font-semibold text-slate-800">Route</p>
                <p className="mt-1">{form.origin || "Origin"}</p>
                <p>{form.destination || "Destination"}</p>
              </div>
            </aside>

            <div className="space-y-4">
              <section className="card">
                <h2 className="text-2xl font-bold text-slate-900">
                  Flights from {form.origin || "Origin"} to {form.destination || "Destination"}
                </h2>

                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                  {dateChips.map((chip, index) => (
                    <button
                      key={chip}
                      className={`rounded-lg border px-2 py-2 text-xs font-semibold ${
                        index === 0
                          ? "border-brand-600 bg-brand-50 text-brand-700"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  <button className="rounded-lg border border-brand-600 bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-700">
                    Cheapest
                  </button>
                  <button className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600">
                    Non-stop first
                  </button>
                  <button className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600">
                    You may prefer
                  </button>
                </div>

                <p className="mt-4 text-sm text-slate-700">
                  Coverage: <strong className="capitalize">{data.metadata.sourceCoverage}</strong>
                </p>
                {data.metadata.warnings.length > 0 ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-800">
                    {data.metadata.warnings.map((warning) => (
                      <li key={warning}>{warning}</li>
                    ))}
                  </ul>
                ) : null}
              </section>

              <section className="space-y-3">
                {transportCards.map((item) => (
                  <article key={`${item.title}-${item.fetchedAt}`} className="card">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-lg font-semibold text-slate-900">{item.title}</p>
                        {item.description ? <p className="text-sm text-slate-600">{item.description}</p> : null}
                        <div className="mt-2 flex flex-wrap gap-2">
                          <span className="badge border-sky-200 bg-sky-50 text-sky-700">{item.source}</span>
                          <span
                            className={`badge capitalize ${
                              item.confidence === "verified"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : item.confidence === "estimated"
                                  ? "border-amber-200 bg-amber-50 text-amber-700"
                                  : "border-rose-200 bg-rose-50 text-rose-700"
                            }`}
                          >
                            {item.confidence}
                          </span>
                        </div>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-xl font-bold text-slate-900">
                          {item.price?.amount ? `${item.price.currency} ${item.price.amount}` : "Check latest fare"}
                        </p>
                        {item.link ? (
                          <a
                            href={item.link}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-block rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
                          >
                            View prices
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </article>
                ))}
              </section>

              <section className="grid gap-4 xl:grid-cols-2">
                <div className="card">
                  <h3 className="mb-2 text-lg font-semibold">Hotels</h3>
                  <ul className="grid gap-2">{data.hotels.map(renderItem)}</ul>
                </div>
                <div className="card">
                  <h3 className="mb-2 text-lg font-semibold">Taxi & Local Transport</h3>
                  <ul className="grid gap-2">{data.transport.taxiEstimates.map(renderItem)}</ul>
                </div>
                <div className="card">
                  <h3 className="mb-2 text-lg font-semibold">Places to Visit</h3>
                  <ul className="grid gap-2">{data.placesToVisit.map(renderItem)}</ul>
                </div>
                <div className="card">
                  <h3 className="mb-2 text-lg font-semibold">Weather</h3>
                  <ul className="grid gap-2">{data.weather.map(renderItem)}</ul>
                </div>
              </section>

              <section className="card">
                <h3 className="mb-2 text-lg font-semibold">Day-wise Plan</h3>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {data.dailyPlan.map((day) => (
                    <article key={day.day} className="rounded-xl border border-sky-100 bg-sky-50/70 p-3">
                      <h4 className="font-semibold">Day {day.day}</h4>
                      <p className="text-sm text-slate-600">{day.date}</p>
                      <ul className="mt-2 grid gap-2">{day.activities.map(renderItem)}</ul>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          </section>
        ) : null}
      </section>
    </main>
  );
}
