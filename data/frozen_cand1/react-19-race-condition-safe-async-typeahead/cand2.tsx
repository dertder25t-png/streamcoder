import React, { useState, useRef, useEffect } from 'react';

// Trickiest edge cases:
// - Handling concurrent requests and discarding stale results.
// - Correctly managing the active option when suggestions change or the input is cleared.
// - Ensuring the listbox and options are accessible with role attributes and keyboard navigation.
// - Cleaning up the abort controller when the component unmounts.

interface AsyncAutocompleteProps {
  fetchSuggestions: (query: string, signal: AbortSignal) => Promise<string[]>;
  onSelect: (suggestion: string) => void;
}

const AsyncAutocomplete: React.FC<AsyncAutocompleteProps> = ({ fetchSuggestions, onSelect }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // Cleanup previous abort controller if it exists
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create a new abort controller for the current request
    abortControllerRef.current = new AbortController();

    // Fetch suggestions with debounce
    const timeoutId = setTimeout(async () => {
      try {
        const response = await fetchSuggestions(query, abortControllerRef.current.signal);
        if (!abortControllerRef.current || abortControllerRef.current.signal.aborted) return;
        setSuggestions(response);
        setActiveIndex(0); // Reset active index when new suggestions arrive
      } catch (error) {
        if (error instanceof Error) {
          console.error('Fetch suggestions error:', error.name, error.message);
        } else {
          console.error('Fetch suggestions error:', error);
        }
      }
    }, 1000);

    return () => {
      clearTimeout(timeoutId);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [query, fetchSuggestions]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prevIndex) => (prevIndex === null ? 0 : (prevIndex + 1) % suggestions.length));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prevIndex) => (prevIndex === null ? suggestions.length - 1 : (prevIndex - 1 + suggestions.length) % suggestions.length));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (activeIndex !== null && activeIndex >= 0 && activeIndex < suggestions.length) {
        onSelect(suggestions[activeIndex]);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setActiveIndex(null);
    }
  };

  return (
    <div>
      <input
        type="text"
        role="combobox"
        aria-expanded={suggestions.length > 0}
        aria-activedescendant={activeIndex !== null ? `suggestion-${activeIndex}` : undefined}
        value={query}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
      />
      {suggestions.length > 0 && (
        <ul role="listbox">
          {suggestions.map((suggestion, index) => (
            <li
              key={suggestion}
              role="option"
              id={`suggestion-${index}`}
              aria-selected={index === activeIndex}
            >
              {suggestion}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export { AsyncAutocomplete };
