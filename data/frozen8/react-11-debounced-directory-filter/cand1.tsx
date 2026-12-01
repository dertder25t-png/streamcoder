import React, { useState, useEffect, useRef } from 'react';

interface Entry {
  id: string;
  name: string;
  department: string;
}

const FilterableDirectory: React.FC<{ entries: Entry[]; delayMs?: number }> = ({ entries, delayMs = 250 }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredEntries, setFilteredEntries] = useState<Entry[]>(entries);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleSearch = () => {
      if (searchQuery) {
        const filtered = entries.filter(entry =>
          entry.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          entry.department.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setFilteredEntries(filtered);
      } else {
        setFilteredEntries(entries);
      }
    };

    if (searchQuery) {
      timeoutRef.current = setTimeout(handleSearch, delayMs);
    } else {
      clearTimeout(timeoutRef.current);
    }

    return () => {
      clearTimeout(timeoutRef.current);
    };
  }, [searchQuery, entries, delayMs]);

  const handleClear = () => {
    setSearchQuery('');
    setFilteredEntries(entries);
  };

  return (
    <div>
      <input
        type="text"
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        placeholder="Search people..."
      />
      <button onClick={handleClear}>Clear</button>
      <ul>
        {filteredEntries.length > 0 ? (
          filteredEntries.map(entry => (
            <li key={entry.id}>
              {entry.name} - {entry.department}
            </li>
          ))
        ) : (
          <li>No matching people</li>
        )}
      </ul>
    </div>
  );
};

export { FilterableDirectory };
