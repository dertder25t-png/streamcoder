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
    const controller = new AbortController();
    abortController.current = controller;

    const debouncedFetch = setTimeout(async () => {
      if (query) {
        try {
          const results = await fetchSuggestions(query, controller.signal);
          if (controller.signal.aborted) return;
          setSuggestions(results);
          setActiveIndex(null);
        } catch (error) {
          console.error('Error fetching suggestions:', error);
        }
      } else {
        setSuggestions([]);
        setActiveIndex(null);
      }
    }, 1000);

    return () => {
      clearTimeout(debouncedFetch);
      controller.abort();
      abortController.current = null;
    };
  }, [query, fetchSuggestions]);

  useEffect(() => {
    if (activeIndex !== null && activeIndex >= 0 && activeIndex < suggestions.length) {
      const optionElement = document.getElementById(`suggestion-${activeIndex}`);
      if (optionElement) {
        optionElement.scrollIntoView({ block: 'nearest', inline: 'center' });
      }
    }
  }, [activeIndex, suggestions]);

  useEffect(() => {
    return () => {
      if (abortController.current) {
        abortController.current.abort();
      }
    };
  }, []);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex(prevIndex => (prevIndex === null || prevIndex === suggestions.length - 1 ? 0 : prevIndex + 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex(prevIndex => (prevIndex === null || prevIndex === 0 ? suggestions.length - 1 : prevIndex - 1));
        break;
      case 'Enter':
        event.preventDefault();
        if (activeIndex !== null && activeIndex >= 0 && activeIndex < suggestions.length) {
          onSelect(suggestions[activeIndex]);
        }
        break;
      case 'Escape':
        event.preventDefault();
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
        value={query}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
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
              onClick={() => {
                onSelect(suggestion);
                setSuggestions([]);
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
