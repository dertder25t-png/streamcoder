import React, { useState, useEffect, useRef, ChangeEvent } from 'react';

interface Entry {
  id: string;
  name: string;
  department: string;
}

interface FilterableDirectoryProps {
  entries: Entry[];
  delayMs?: number;
}

const FilterableDirectory: React.FC<FilterableDirectoryProps> = ({
  entries,
  delayMs = 250,
}) => {
  const [query, setQuery] = useState('');
  const [filteredEntries, setFilteredEntries] = useState<Entry[]>([]);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initial filtering with empty query
  useEffect(() => {
    setFilteredEntries(
      entries.filter(entry =>
        entry.name.toLowerCase().includes(query.toLowerCase()) ||
        entry.department.toLowerCase().includes(query.toLowerCase())
      )
    );
  }, [entries, query]);

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    // Clear any existing debounce timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set a new debounce timer
    debounceTimerRef.current = setTimeout(() => {
      setFilteredEntries(
        entries.filter(entry =>
          entry.name.toLowerCase().includes(value.toLowerCase()) ||
          entry.department.toLowerCase().includes(value.toLowerCase())
        )
      );
    }, delayMs);
  };

  const handleClear = () => {
    setQuery('');
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setFilteredEntries([]);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const isEmpty = filteredEntries.length === 0;

  return (
    <div>
      <input
        ref={inputRef}
        type="text"
        placeholder="Search by name or department..."
        value={query}
        onChange={handleInput}
      />
      <button onClick={handleClear}>Clear</button>
      <ul>
        {isEmpty ? <li>No matching people</li> : filteredEntries.map(entry => (
          <li key={entry.id}>
            {entry.name} ({entry.department})
          </li>
        ))}
      </ul>
    </div>
  );
};

export { FilterableDirectory };
