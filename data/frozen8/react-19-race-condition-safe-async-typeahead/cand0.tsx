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
    // Cleanup previous request
    if (abortController.current) {
      abortController.current.abort();
    }
    abortController.current = new AbortController();

    const fetch = async () => {
      try {
        const result = await fetchSuggestions(query, abortController.current.signal);
        if (abortController.current) {
          setSuggestions(result);
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Error fetching suggestions:', error);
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
    if (activeIndex !== null && activeIndex >= 0 && activeIndex < suggestions.length) {
      inputRef.current?.setAttribute('aria-activedescendant', `suggestion-${activeIndex}`);
    } else {
      inputRef.current?.removeAttribute('aria-activedescendant');
    }
  }, [activeIndex, suggestions]);

  useEffect(() => {
    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setActiveIndex((prev) => (prev === null || prev === suggestions.length - 1 ? 0 : prev + 1));
          break;
        case 'ArrowUp':
          event.preventDefault();
          setActiveIndex((prev) => (prev === null || prev === 0 ? suggestions.length - 1 : prev - 1));
          break;
        case 'Enter':
          event.preventDefault();
          if (activeIndex !== null && activeIndex >= 0 && activeIndex < suggestions.length) {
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

    inputRef.current?.addEventListener('keydown', handleKeyDown);
    return () => {
      inputRef.current?.removeEventListener('keydown', handleKeyDown);
    };
  }, [onSelect, suggestions, activeIndex]);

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
              aria-selected={activeIndex === index}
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
