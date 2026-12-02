import React, { useState, useEffect, useRef } from 'react';

export interface Person {
  id: string;
  name: string;
  department: string;
}

export interface FilterableDirectoryProps {
  entries: Person[];
  delayMs?: number;
}

export function FilterableDirectory({ entries, delayMs = 250 }: FilterableDirectoryProps) {
  const [input, setInput] = useState<string>('');
  const [visibleEntries, setVisibleEntries] = useState<Person[]>([]);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Immediate filtering on every keystroke
  const immediateFilter = (search: string) => {
    const lowered = search.toLowerCase();
    return entries.filter(
      entry =>
        lowered.length === 0 ||
        entry.name.toLowerCase().includes(lowered) ||
        entry.department.toLowerCase().includes(lowered)
    );
  };

  // Debounced filtering applied after delayMs idle period
  const applyDebounceFilter = () => {
    const filtered = immediateFilter(input);
    setVisibleEntries(filtered);
  };

  // Clear any pending debounce timer
  const clearTimer = () => {
    if (debounceTimer.current !== null) {
      clearTimeout(debounceTimer.current);
      debounceTimer.current = null;
    }
  };

  useEffect(() => {
    // Immediate UI update
    const filteredNow = immediateFilter(input);
    setVisibleEntries(filteredNow);

    // Cancel previous debounce if exists
    clearTimer();

    // Set new debounce timer
    if (delayMs > 0) {
      debounceTimer.current = setTimeout(applyDebounceFilter, delayMs);
    }

    // Cleanup on unmount or dependency change
    return () => clearTimer();
  }, [input, delayMs]);

  const handleClear = () => {
    setInput('');
    clearTimer();
    setVisibleEntries([]);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInput(value);
  };

  const isZeroVisible = visibleEntries.length === 0;

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <input
          type="text"
          value={input}
          onChange={handleChange}
          placeholder="Search people..."
          style={{ width: '100%', padding: '0.5rem' }}
        />
        <button onClick={handleClear} style={{ marginLeft: '0.5rem', padding: '0.5rem 1rem' }}>
          Clear
        </button>
      </div>

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {isZeroVisible ? (
          <li style={{ color: '#666', padding: '0.5rem' }}>No matching people</li>
        ) : (
          visibleEntries.map(entry => (
            <li key={entry.id} style={{ padding: '0.5rem', borderBottom: '1px solid #ddd' }}>
              {entry.name} ({entry.department})
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
