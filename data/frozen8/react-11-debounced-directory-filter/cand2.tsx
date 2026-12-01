import React, { useState, useEffect, useRef } from 'react';

interface Person {
  id: string;
  name: string;
  department: string;
}

type FilterableDirectoryProps = {
  entries: Person[];
  delayMs?: number;
};

const FilterableDirectory: React.FC<FilterableDirectoryProps> = ({ entries, delayMs = 250 }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredEntries, setFilteredEntries] = useState<Person[]>(entries);
  const debouncedSearchRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleSearch = () => {
      if (debouncedSearchRef.current) {
        clearTimeout(debouncedSearchRef.current);
      }
      debouncedSearchRef.current = setTimeout(() => {
        const filtered = entries.filter(entry =>
          entry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          entry.department.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredEntries(filtered);
      }, delayMs);
    };

    handleSearch();

    return () => {
      if (debouncedSearchRef.current) {
        clearTimeout(debouncedSearchRef.current);
      }
    };
  }, [entries, searchTerm, delayMs]);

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
