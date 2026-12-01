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
  const abortController = useRef<AbortController>(new AbortController());

  useEffect(() => {
    return () => {
      abortController.current.abort();
    };
  }, []);

  const handleInputChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = event.target.value;
    setQuery(newQuery);
    setSuggestions([]);
    setActiveIndex(null);

    const controller = new AbortController();
    abortController.current = controller;

    setTimeout(async () => {
      if (newQuery === query) {
        try {
          const newSuggestions = await fetchSuggestions(newQuery, controller.signal);
          if (newQuery === query) {
            setSuggestions(newSuggestions);
          }
        } catch (error) {
          if (error.name !== 'AbortError') {
            throw error;
          }
        }
      }
    }, 1000);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prevIndex) => {
        if (prevIndex === null) return 0;
        if (prevIndex === suggestions.length - 1) return 0;
        return prevIndex + 1;
      });
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prevIndex) => {
        if (prevIndex === null) return suggestions.length - 1;
        if (prevIndex === 0) return suggestions.length - 1;
        return prevIndex - 1;
      });
    } else if (event.key === 'Enter' && activeIndex !== null) {
      event.preventDefault();
      onSelect(suggestions[activeIndex]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setSuggestions([]);
      setActiveIndex(null);
    }
  };

  return (
    <div role="combobox" aria-expanded={suggestions.length > 0} aria-owns="suggestions-list">
      <input
        type="text"
        value={query}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        ref={inputRef}
        aria-autocomplete="list"
        aria-activedescendant={activeIndex !== null ? `suggestion-${activeIndex}` : undefined}
      />
      {suggestions.length > 0 && (
        <ul id="suggestions-list" role="listbox">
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
