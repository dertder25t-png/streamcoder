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
  const timeoutRef = useRef<number | null>(null);

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const term = event.target.value;
    setSearchTerm(term);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      const results = entries.filter(entry =>
        entry.name.toLowerCase().includes(term.toLowerCase()) ||
        entry.department.toLowerCase().includes(term.toLowerCase())
      );
      setFilteredEntries(results);
    }, delayMs);
  };

  const handleClear = () => {
    setSearchTerm('');
    setFilteredEntries(entries);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div>
      <input
        type="text"
        value={searchTerm}
        onChange={handleSearch}
        placeholder="Search by name or department"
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

export { FilterableDirectory };
