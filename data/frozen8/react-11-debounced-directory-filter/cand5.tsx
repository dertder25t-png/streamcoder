import React, { useState, useEffect, useRef } from 'react';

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
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredEntries, setFilteredEntries] = useState<Person[]>(entries);
  const debounceTimer = useRef<number | null>(null);

  useEffect(() => {
    const handleSearch = () => {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      const filtered = entries.filter(entry => 
        entry.name.toLowerCase().includes(lowerCaseSearchTerm) || 
        entry.department.toLowerCase().includes(lowerCaseSearchTerm)
      );
      setFilteredEntries(filtered);
    };

    if (searchTerm) {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
      debounceTimer.current = setTimeout(handleSearch, delayMs);
    } else {
      setFilteredEntries(entries);
    }

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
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
        onChange={e => setSearchTerm(e.target.value)}
        placeholder="Search by name or department"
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
