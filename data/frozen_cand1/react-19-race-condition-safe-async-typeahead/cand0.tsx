import React, { useState, useRef, useEffect } from 'react';

// Trickiest edge cases:
// - Handling concurrent requests: Discard stale results.
// - Cleanup: Abort previous request on unmount.
// - Boundary inputs: Empty query should not trigger fetch.
// - Keyboard navigation: Arrow keys, Enter, Escape.

interface AsyncAutocompleteProps {
  fetchSuggestions: (query: string, signal: AbortSignal) => Promise<string[]>;
  onSelect: (suggestion: string) => void;
}

const AsyncAutocomplete: React.FC<AsyncAutocompleteProps> = ({ fetchSuggestions, onSelect }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const abortController = useRef<AbortController | null>(null);

  useEffect(() => {
    // Cleanup previous request
    if (abortController.current) {
      abortController.current.abort();
    }
    abortController.current = new AbortController();

    const fetch = async () => {
      try {
        const result = await fetchSuggestions(query, abortController.current.signal);
        if (abortController.current.signal.aborted) return;
        setSuggestions(result);
        setActiveIndex(null); // Reset active index when new suggestions arrive
      } catch (error) {
        if (error instanceof Error) {
          console.error(`Error fetching suggestions: ${error.name}, ${error.message}`);
        }
      }
    };

    // Debounce the fetch call
    const timeoutId = setTimeout(fetch, 1000);

    return () => {
      clearTimeout(timeoutId);
      if (abortController.current) {
        abortController.current.abort();
      }
    };
  }, [query, fetchSuggestions]);

  useEffect(() => {
    // Handle keydown events on the input
    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setActiveIndex((prevIndex) => {
            if (prevIndex === null) return 0;
            if (prevIndex === suggestions.length - 1) return 0;
            return prevIndex + 1;
          });
          break;
        case 'ArrowUp':
          event.preventDefault();
          setActiveIndex((prevIndex) => {
            if (prevIndex === null) return suggestions.length - 1;
            if (prevIndex === 0) return suggestions.length - 1;
            return prevIndex - 1;
          });
          break;
        case 'Enter':
          event.preventDefault();
          if (activeIndex !== null && activeIndex < suggestions.length) {
            onSelect(suggestions[activeIndex]);
          }
          break;
        case 'Escape':
          event.preventDefault();
          setActiveIndex(null);
          break;
        default:
          break;
      }
    };

    const inputRef = useRef<HTMLInputElement>(null);
    if (inputRef.current) {
      inputRef.current.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      if (inputRef.current) {
        inputRef.current.removeEventListener('keydown', handleKeyDown);
      }
    };
  }, [suggestions, onSelect]);

  return (
    <div>
      <input
        type="text"
        role="combobox"
        aria-expanded={suggestions.length > 0}
        aria-activedescendant={activeIndex !== null ? `suggestion-${activeIndex}` : undefined}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        ref={inputRef}
      />
      {suggestions.length > 0 && (
        <ul role="listbox">
          {suggestions.map((suggestion, index) => (
            <li
              key={suggestion}
              role="option"
              id={`suggestion-${index}`}
              aria-selected={index === activeIndex}
              onClick={() => {
                onSelect(suggestion);
                setActiveIndex(null);
              }}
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
