import React, { useState, useEffect, useRef } from 'react';

// Tricky edge cases:
// - Debounce timer should be cleared on unmount
// - Debounce timer should be cleared when "Clear" button is clicked
// - Input should update immediately on keystrokes
// - List should filter after delayMs elapses after last keystroke
// - Matches should be case-insensitive
// - "No matching people" should be displayed when zero entries match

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

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const term = event.target.value;
    setSearchTerm(term);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      const filtered = entries.filter(entry =>
        entry.name.toLowerCase().includes(term.toLowerCase()) ||
        entry.department.toLowerCase().includes(term.toLowerCase())
      );
      setFilteredEntries(filtered);
    }, delayMs);
  };

  const handleClear = () => {
    setSearchTerm('');
    setFilteredEntries(entries);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  return (
    <div>
      <input
        type="text"
        value={searchTerm}
        onChange={handleSearch}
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

export { FilterableDirectory };
