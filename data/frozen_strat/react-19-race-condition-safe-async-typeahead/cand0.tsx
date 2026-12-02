import React, { useState, useRef, useEffect } from 'react';

interface AsyncAutocompleteProps {
  fetchSuggestions: (query: string, signal: AbortSignal) => Promise<string[]>;
  onSelect: (suggestion: string) => void;
}

const AsyncAutocomplete: React.FC<AsyncAutocompleteProps> = ({ fetchSuggestions, onSelect }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortController = useRef<AbortController | null>(null);

  useEffect(() => {
    if (abortController.current) {
      abortController.current.abort();
    }
    abortController.current = new AbortController();

    const fetch = async () => {
      try {
        const result = await fetchSuggestions(query, abortController.current.signal);
        if (abortController.current.signal.aborted) return;
        setSuggestions(result);
        setActiveIndex(null);
      } catch (error) {
        if (error instanceof Error) {
          console.error(error.name, error.message);
        }
      }
    };

    const debouncedFetch = setTimeout(fetch, 1000);
    return () => {
      clearTimeout(debouncedFetch);
      if (abortController.current) {
        abortController.current.abort();
      }
    };
  }, [query, fetchSuggestions]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.setAttribute('aria-activedescendant', activeIndex !== null ? `suggestion-${activeIndex}` : '');
    }
  }, [activeIndex]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev === null || prev === suggestions.length - 1 ? 0 : prev + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev === null || prev === 0 ? suggestions.length - 1 : prev - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (activeIndex !== null && activeIndex < suggestions.length) {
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
        aria-owns={suggestions.length > 0 ? 'suggestions-list' : undefined}
        value={query}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        ref={inputRef}
      />
      {suggestions.length > 0 && (
        <ul
          id="suggestions-list"
          role="listbox"
          style={{ border: '1px solid #ccc', listStyle: 'none', padding: 0, margin: 0 }}
        >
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
