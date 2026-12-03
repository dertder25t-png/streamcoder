import { useEffect, useState } from "react";

// Tricky edge cases:
// 1. Rapid switching between regions should clear the selected city and disable the city select.
// 2. Out-of-order responses from earlier region fetches should be ignored.
// 3. If fetchCities rejects, the error state should be displayed, and retrying should only re-fetch the currently selected region.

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
    if (!region) return;
    setLoading(true);
    setError(false);
    fetchCities(region)
      .then((list) => {
        if (region === lastFetchedRegion) {
          setCities(list);
          setCity(""); // Clear the selected city
        }
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (error instanceof Error) {
          console.error(error.name, error.message);
        }
        setError(true);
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
