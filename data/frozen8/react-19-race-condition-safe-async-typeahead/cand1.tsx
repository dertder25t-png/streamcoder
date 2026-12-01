import React, { useState, useEffect, useRef } from 'react';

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
    // Cleanup previous request on component unmount
    return () => {
      if (abortController.current) {
        abortController.current.abort();
      }
    };
  }, []);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = event.target.value;
    setQuery(newQuery);

    if (abortController.current) {
      abortController.current.abort();
    }
    abortController.current = new AbortController();

    const timeoutId = setTimeout(async () => {
      try {
        const newSuggestions = await fetchSuggestions(newQuery, abortController.current.signal);
        setSuggestions(newSuggestions);
        setActiveIndex(null);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Error fetching suggestions:', error);
        }
      }
    }, 1000);

    return () => clearTimeout(timeoutId);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (suggestions.length > 0) {
        setActiveIndex((prevIndex) => (prevIndex === null || prevIndex === suggestions.length - 1 ? 0 : prevIndex + 1));
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (suggestions.length > 0) {
        setActiveIndex((prevIndex) => (prevIndex === null || prevIndex === 0 ? suggestions.length - 1 : prevIndex - 1));
      }
    } else if (event.key === 'Enter' && activeIndex !== null) {
      event.preventDefault();
      onSelect(suggestions[activeIndex]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setActiveIndex(null);
    }
  };

  return (
    <div>
      <input
        type="text"
        value={query}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-expanded={suggestions.length > 0}
        aria-activedescendant={activeIndex !== null ? `suggestion-${activeIndex}` : undefined}
      />
      {suggestions.length > 0 && (
        <ul role="listbox">
          {suggestions.map((suggestion, index) => (
            <li
              key={index}
              id={`suggestion-${index}`}
              role="option"
              aria-selected={index === activeIndex}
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
