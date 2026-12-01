import React, { useState, useRef, useEffect } from 'react';

export interface AsyncAutocompleteProps {
  fetchSuggestions: (query: string, signal: AbortSignal) => Promise<string[]>;
  onSelect: (suggestion: string) => void;
}

export const AsyncAutocomplete: React.FC<AsyncAutocompleteProps> = ({ fetchSuggestions, onSelect }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const abortController = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      abortController.current?.abort();
    };
  }, []);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = event.target.value;
    setQuery(newQuery);
    setActiveIndex(null);

    if (abortController.current) {
      abortController.current.abort();
    }

    abortController.current = new AbortController();
    const signal = abortController.current.signal;

    fetchSuggestions(newQuery, signal)
      .then((newSuggestions) => {
        if (!signal.aborted) {
          setSuggestions(newSuggestions);
        }
      })
      .catch(() => {
        // Do nothing, as the error will be handled by the AbortController
      });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prevIndex) => {
        if (prevIndex === null || prevIndex === suggestions.length - 1) {
          return 0;
        } else {
          return prevIndex + 1;
        }
      });
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prevIndex) => {
        if (prevIndex === null || prevIndex === 0) {
          return suggestions.length - 1;
        } else {
          return prevIndex - 1;
        }
      });
    } else if (event.key === 'Enter' && activeIndex !== null) {
      event.preventDefault();
      onSelect(suggestions[activeIndex]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setActiveIndex(null);
    }
  };

  useEffect(() => {
    if (activeIndex !== null && inputRef.current) {
      inputRef.current.setAttribute('aria-activedescendant', `suggestion-${activeIndex}`);
    } else {
      inputRef.current?.removeAttribute('aria-activedescendant');
    }
  }, [activeIndex]);

  return (
    <div>
      <input
        type="text"
        role="combobox"
        value={query}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        ref={inputRef}
        aria-autocomplete="list"
        aria-expanded={suggestions.length > 0}
        aria-owns={suggestions.length > 0 ? 'suggestions-list' : undefined}
        aria-activedescendant={activeIndex !== null ? `suggestion-${activeIndex}` : undefined}
      />
      {suggestions.length > 0 && (
        <ul
          id="suggestions-list"
          role="listbox"
          style={{ position: 'absolute', width: '100%' }}
        >
          {suggestions.map((suggestion, index) => (
            <li
              key={index}
              role="option"
              id={`suggestion-${index}`}
              tabIndex={-1}
              onMouseMove={() => setActiveIndex(index)}
              onClick={() => {
                setActiveIndex(index);
                onSelect(suggestion);
              }}
              aria-selected={activeIndex === index ? 'true' : 'false'}
            >
              {suggestion}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
