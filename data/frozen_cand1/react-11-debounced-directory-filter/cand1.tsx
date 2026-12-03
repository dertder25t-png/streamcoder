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

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const term = event.target.value;
    setSearchTerm(term);

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(() => {
      const filtered = entries.filter(entry =>
        entry.name.toLowerCase().includes(term.toLowerCase()) ||
        entry.department.toLowerCase().includes(term.toLowerCase())
      );
      setFilteredEntries(filtered);
    }, delayMs);
  };

  const handleClearClick = () => {
    setSearchTerm('');
    setFilteredEntries(entries);
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
  };

  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  return (
    <div>
      <input
        type="text"
        value={searchTerm}
        onChange={handleSearchChange}
        placeholder="Search by name or department"
      />
      <button onClick={handleClearClick}>Clear</button>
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

export { FilterableDirectory };
