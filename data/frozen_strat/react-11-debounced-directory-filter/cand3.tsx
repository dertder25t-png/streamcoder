import React, { useState, useEffect, useRef } from 'react';

export interface Person {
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

  useEffect(() => {
    return () => {
      clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const term = event.target.value.toLowerCase();
    setSearchTerm(term);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      const filtered = entries.filter(entry => 
        entry.name.toLowerCase().includes(term) || 
        entry.department.toLowerCase().includes(term)
      );
      setFilteredEntries(filtered);
    }, delayMs);
  };

  const handleClear = () => {
    setSearchTerm('');
    setFilteredEntries(entries);
  };

  return (
    <div>
      <input type="text" value={searchTerm} onChange={handleSearch} placeholder="Search..." />
      <button onClick={handleClear}>Clear</button>
      {filteredEntries.length === 0 ? (
        <div>No matching people</div>
      ) : (
        <ul>
          {filteredEntries.map(entry => (
            <li key={entry.id}>{`${entry.name} - ${entry.department}`}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FilterableDirectory;
