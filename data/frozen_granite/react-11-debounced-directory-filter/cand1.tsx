import React, { useState, useEffect, useRef, ChangeEvent } from 'react';

export interface Entry {
  id: string;
  name: string;
  department: string;
}

export interface FilterableDirectoryProps {
  entries: Entry[];
  delayMs?: number;
}

const FilterableDirectory: React.FC<FilterableDirectoryProps> = ({
  entries,
  delayMs = 250,
}) => {
  const [searchText, setSearchText] = useState<string>('');
  const [visibleEntries, setVisibleEntries] = useState<Entry[]>([]);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initial visible entries based on empty search
  useEffect(() => {
    setVisibleEntries(
      entries.filter(e =>
        e.name.toLowerCase().includes(searchText.toLowerCase()) ||
        e.department.toLowerCase().includes(searchText.toLowerCase())
      )
    );
  }, [entries, searchText]);

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchText(value);

    // Cancel any pending debounce
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Schedule the actual filtering after delayMs
    debounceTimerRef.current = setTimeout(() => {
      setVisibleEntries(
        entries.filter(e =>
          e.name.toLowerCase().includes(value.toLowerCase()) ||
          e.department.toLowerCase().includes(value.toLowerCase())
        )
      );
    }, delayMs);
  };

  const handleClearClick = () => {
    setSearchText('');
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setVisibleEntries([]);
  };

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, []);

  const isMatch = (entry: Entry, query: string) => {
    return
      entry.name.toLowerCase().includes(query.toLowerCase()) ||
      entry.department.toLowerCase().includes(query.toLowerCase());
  };

  const filteredEntries = entries.filter(e => isMatch(e, searchText));

  // Use visibleEntries for debounced display, but allow immediate clear reset
  // The clear button resets immediately (already handled in handleClearClick)
  return (
    <div>
      <div className="flex items-center space-x-4">
        <input
          type="search"
          placeholder="Search people..."
          value={searchText}
          onChange={handleSearchChange}
          className="flex-grow rounded border border-gray-300 p-2"
        />
        <button
          onClick={handleClearClick}
          className="text-sm text-blue-600 hover:underline"
        >
          Clear
        </button>
      </div>

      {searchText.trim() === '' ? (
        <div className="mt-4 text-gray-600">
          No search query entered
        </div>
      ) : (
        <>
          {filteredEntries.length === 0 ? (
            <div className="mt-4 text-gray-600">No matching people</div>
          ) : (
            <ul className="mt-4 space-y-2">
              {filteredEntries.map(entry => (
                <li key={entry.id} className="border rounded p-2">
                  <div className="flex items-start space-x-2">
                    <span>{entry.name}</span>
                    <span>{entry.department}</span>
                  </div>
                </li>
              ))}
          </>
        )}
      )}

      {/* Show visibleEntries during debounce delay (optional UI effect) */}
      {visibleEntries.length > 0 && searchText.trim() !== '' && (
        <ul className="mt-4 space-y-2">
          {visibleEntries.map(entry => (
            <li key={entry.id} className="border rounded p-2">
              <div className="flex items-start space-x-2">
                <span>{entry.name}</span>
                <span>{entry.department}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FilterableDirectory;
