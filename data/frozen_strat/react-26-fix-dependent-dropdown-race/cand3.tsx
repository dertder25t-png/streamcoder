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
  const [error, setError] = useState<unknown | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [lastFetchedRegion, setLastFetchedRegion] = useState<string | null>(null);

  useEffect(() => {
    if (!region) {
      setCity("");
      return;
    }
    setLoading(true);
    setError(null);
    setLastFetchedRegion(region);
    fetchCities(region)
      .then((list) => {
        if (region === lastFetchedRegion) {
          setCities(list);
          setCity("");
        }
        setLoading(false);
      })
      .catch((error) => {
        if (error instanceof Error) {
          setError(error);
        }
        setLoading(false);
      });
  }, [region, attempt]);

  useEffect(() => {
    if (!region) return;
    if (lastFetchedRegion !== region) setCity("");
  }, [region, lastFetchedRegion]);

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
