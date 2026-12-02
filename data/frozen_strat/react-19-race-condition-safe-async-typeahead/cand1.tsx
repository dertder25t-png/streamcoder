import React, { useState, useRef, useEffect } from 'react';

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
    // Cleanup previous request if it exists
    if (abortController.current) {
      abortController.current.abort();
    }

    // Create a new AbortController for the current request
    abortController.current = new AbortController();

    // Fetch suggestions with debouncing
    const timeoutId = setTimeout(async () => {
      try {
        const result = await fetchSuggestions(query, abortController.current.signal);
        if (abortController.current.signal.aborted) return;
        setSuggestions(result);
        setActiveIndex(null); // Reset active index when suggestions change
      } catch (error) {
        if (error instanceof Error) {
          console.error(`Error fetching suggestions: ${error.name} - ${error.message}`);
        }
      }
    }, 1000);

    // Cleanup on unmount
    return () => {
      clearTimeout(timeoutId);
      if (abortController.current) {
        abortController.current.abort();
      }
    };
  }, [query, fetchSuggestions]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex((prevIndex) => {
          if (prevIndex === null) {
            return 0;
          } else if (prevIndex < suggestions.length - 1) {
            return prevIndex + 1;
          } else {
            return prevIndex;
          }
        });
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex((prevIndex) => {
          if (prevIndex === null) {
            return 0;
          } else if (prevIndex > 0) {
            return prevIndex - 1;
          } else {
            return prevIndex;
          }
        });
        break;
      case 'Enter':
        if (activeIndex !== null && activeIndex < suggestions.length) {
          onSelect(suggestions[activeIndex]);
        }
        break;
      case 'Escape':
        setSuggestions([]);
        setActiveIndex(null);
        break;
      default:
        break;
    }
  };

  return (
    <div role="combobox" aria-expanded={suggestions.length > 0}>
      <input
        type="text"
        role="combobox"
        value={query}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        aria-activedescendant={activeIndex !== null ? `suggestion-${activeIndex}` : undefined}
      />
      {suggestions.length > 0 && (
        <ul role="listbox">
          {suggestions.map((suggestion, index) => (
            <li
              key={suggestion}
              role="option"
              id={`suggestion-${index}`}
              aria-selected={activeIndex === index ? 'true' : 'false'}
              onClick={() => onSelect(suggestion)}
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
