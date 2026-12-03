import React, { useState, useEffect, useRef } from 'react';

// Tricky edge cases:
// - What if entries is undefined or null?
// - What if delayMs is negative or zero?
// - What if the search input contains invalid characters?
// - How do we handle clearing the debounce timer on unmount?

interface FilterableDirectoryProps {
  entries: { id: string; name: string; department: string }[];
  delayMs?: number;
}

export const FilterableDirectory: React.FC<FilterableDirectoryProps> = ({ entries = [], delayMs = 250 }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredEntries, setFilteredEntries] = useState(entries);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const handleSearch = () => {
      if (searchTerm === '') {
        setFilteredEntries(entries);
        return;
      }

      const debouncedTimeout = setTimeout(() => {
        const filtered = entries.filter(entry =>
          entry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          entry.department.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredEntries(filtered);
      }, delayMs);

      timeoutRef.current = debouncedTimeout;
    };

    handleSearch();

    return () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [searchTerm, entries, delayMs]);

  const handleClear = () => {
    setSearchTerm('');
    setFilteredEntries(entries);
  };

  return (
    <div>
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search people..."
      />
      <button onClick={handleClear}>Clear</button>
      <ul>
        {filteredEntries.length === 0 ? (
          <li>No matching people</li>
        ) : (
          filteredEntries.map(entry => (
            <li key={entry.id}>
              {entry.name} - {entry.department}
            </li>
          ))
        )}
      </ul>
    </div>
  );
};
