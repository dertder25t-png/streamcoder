import React, { useState, useEffect, useRef } from 'react';

interface Entry {
  id: string;
  name: string;
  department: string;
}

interface FilterableDirectoryProps {
  entries: Array<Entry>;
  delayMs: number;
}

export const FilterableDirectory: React.FC<FilterableDirectoryProps> = ({
  entries,
  delayMs = 250,
}) => {
  const [searchText, setSearchText] = useState<string>('');
  const [filteredEntries, setFilteredEntries] = useState<Array<Entry>>([]);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [clearPending, setClearPending] = useState<boolean>(false);

  // Clear on unmount or when clearPending becomes true
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchText(e.target.value);
    if (clearPending) {
      setClearPending(false);
      setFilteredEntries([]);
      return;
    }
    // Immediate UI update for search input
    // Trigger debounce for list filtering
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      setFilteredEntries(computeFilteredEntries(entries, searchText));
      setClearPending(false);
    }, delayMs);
  };

  const handleClearClick = () => {
    setClearPending(true);
    // No debounce timer started for clear; immediate reset
    setFilteredEntries([]);
    setSearchText('');
  };

  const computeFilteredEntries = (
    entries: Array<Entry>,
    query: string,
  ): Array<Entry> => {
    if (!query.trim()) {
      return entries;
    }
    const lowerQuery = query.toLowerCase();
    return entries.filter((entry) => {
      const lowerName = entry.name.toLowerCase();
      const lowerDept = entry.department.toLowerCase();
      return lowerName.includes(lowerQuery) || lowerDept.includes(lowerQuery);
    });
  };

  // Initial filter on mount
  useEffect(() => {
    setFilteredEntries(computeFilteredEntries(entries, searchText));
  }, [entries, searchText]);

  const isEmpty = filteredEntries.length === 0;

  return (
    <div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          type="search"
          placeholder="Search people..."
          value={searchText}
          onChange={handleSearchChange}
          style={{ flex: 1 }}
        />
        <button onClick={handleClearClick}>Clear</button>
      </div>

      {isEmpty ? (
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
