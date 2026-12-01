import React, { useState, useEffect } from 'react';

interface Person {
  id: string;
  name: string;
  department: string;
}

interface FilterableDirectoryProps {
  entries: Person[];
  delayMs?: number;
}

const FilterableDirectory: React.FC<FilterableDirectoryProps> = ({ entries, delayMs = 250 }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredEntries, setFilteredEntries] = useState(entries);
  const [debounceTimer, setDebounceTimer] = useState<number | null>(null);

  useEffect(() => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    const timerId = setTimeout(() => {
      const filtered = entries.filter(entry =>
        entry.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.department.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredEntries(filtered);
    }, delayMs);

    setDebounceTimer(timerId);

    return () => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
    };
  }, [entries, searchQuery, delayMs]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  const handleClearClick = () => {
    setSearchQuery('');
    setFilteredEntries(entries);
  };

  return (
    <div>
      <input
        type="text"
        value={searchQuery}
        onChange={handleSearchChange}
        placeholder="Search by name or department"
      />
      <button onClick={handleClearClick}>Clear</button>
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
