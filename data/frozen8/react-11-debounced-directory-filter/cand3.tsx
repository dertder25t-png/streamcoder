import React, { useState, useEffect, useRef } from 'react';

const FilterableDirectory: React.FC<{ entries: { id: string; name: string; department: string }[]; delayMs?: number }> = ({ entries, delayMs = 250 }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredEntries, setFilteredEntries] = useState(entries);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      const filtered = entries.filter(entry =>
        entry.name.toLowerCase().includes(searchTerm.toLowerCase()) || entry.department.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredEntries(filtered);
    }, delayMs);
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
      <input type="text" value={searchTerm} onChange={handleSearch} placeholder="Search by name or department" />
      <button onClick={() => setSearchTerm('')}>Clear</button>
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
