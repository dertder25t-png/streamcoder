import { useEffect, useState } from "react";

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
  const [lastFetchedRegion, setLastFetchedRegion] = useState<string | null>(null);

  useEffect(() => {
    if (!region) return;
    setCity(""); // Clear city when region changes
    setCities([]); // Clear cities when region changes
    setLoading(true);
    setError(false);
    setLastFetchedRegion(region); // Track the region that was last fetched

    fetchCities(region)
      .then((list) => {
        if (region !== lastFetchedRegion) return; // Ignore out-of-order responses
        setCities(list);
        setLoading(false);
      })
      .catch(() => {
        if (region !== lastFetchedRegion) return; // Ignore out-of-order responses
        setError(true);
        setLoading(false);
      });
  }, [region, attempt]);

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
            if (loading) return; // Disable city select while loading
            setCity(e.target.value);
            onChange({ region, city: e.target.value });
          }}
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
