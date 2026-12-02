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
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredEntries, setFilteredEntries] = useState<Person[]>(entries);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setSearchQuery(query);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      const filtered = entries.filter((entry) =>
        entry.name.toLowerCase().includes(query.toLowerCase()) ||
        entry.department.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredEntries(filtered);
    }, delayMs);
  };

  const handleClearClick = () => {
    setSearchQuery('');
    setFilteredEntries(entries);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  };

  return (
    <div>
      <input
        type="text"
        value={searchQuery}
        onChange={handleSearchChange}
        placeholder="Search people..."
      />
      <button onClick={handleClearClick}>Clear</button>
      {filteredEntries.length === 0 ? (
        <p>No matching people</p>
      ) : (
        <ul>
          {filteredEntries.map((entry) => (
            <li key={entry.id}>
              {entry.name} - {entry.department}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export { FilterableDirectory };
