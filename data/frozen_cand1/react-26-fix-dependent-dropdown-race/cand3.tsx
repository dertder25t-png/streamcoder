import { useEffect, useState } from "react";

// Tricky edge case: if a user switches regions quickly, the fetch for the previous region may resolve after the current one, leading to outdated city data.
// Boundary input: an empty region should not trigger a fetch.
// Cleanup requirement: clear the city state when the region changes to prevent stale city data.
// Cleanup requirement: disable the city select while loading to prevent user interaction during async operations.

export function RegionCityPicker({
  regions,
  fetchCities,
  onChange,
}: {
  regions: string[];
  fetchCities: (region: string) => Promise<string[]>;
  onChange: (value: { region: string; city: string }) => void;
}) {
  const [region, setRegion] = useState("");
  const [city, setCity] = useState("");
  const [cities, setCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [lastFetchedRegion, setLastFetchedRegion] = useState("");

  useEffect(() => {
    if (!region) {
      setCity("");
      setCities([]);
      return;
    }
    setLoading(true);
    setError(false);
    fetchCities(region)
      .then((list) => {
        if (region !== lastFetchedRegion) return;
        setCities(list);
        setLoading(false);
      })
      .catch((error) => {
        if (error instanceof Error) {
          setError(true);
        }
        setLoading(false);
      });
  }, [region, attempt]);

  useEffect(() => {
    setLastFetchedRegion(region);
  }, [region]);

  return (
    <div>
      <label>
        Region
        <select value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">Select a region</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </label>
      <label>
        City
        <select
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            onChange({ region, city: e.target.value });
          }}
          disabled={loading}
        >
          <option value="">Select a city</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <div role="alert">
          Could not load cities.
          <button type="button" onClick={() => setAttempt((a) => a + 1)}>
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
