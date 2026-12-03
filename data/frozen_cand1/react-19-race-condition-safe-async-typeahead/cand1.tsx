import React, { useState, useRef, useEffect } from 'react';

interface AsyncAutocompleteProps {
  fetchSuggestions: (query: string, signal: AbortSignal) => Promise<string[]>;
  onSelect: (suggestion: string) => void;
}

export function AsyncAutocomplete({ fetchSuggestions, onSelect }: AsyncAutocompleteProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortController = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (abortController.current) {
        abortController.current.abort();
      }
    };
  }, []);

  const handleInputChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = event.target.value;
    setQuery(newQuery);
    setActiveIndex(null);

    if (abortController.current) {
      abortController.current.abort();
    }
    abortController.current = new AbortController();

    try {
      const suggestions = await fetchSuggestions(newQuery, abortController.current.signal);
      setSuggestions(suggestions);
    } catch (error) {
      if (error instanceof Error) {
        console.error(error.name, error.message);
      }
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex(prevActiveIndex => {
          if (suggestions.length === 0) return null;
          const nextIndex = prevActiveIndex === null ? 0 : (prevActiveIndex + 1) % suggestions.length;
          return nextIndex;
        });
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex(prevActiveIndex => {
          if (suggestions.length === 0) return null;
          const nextIndex = prevActiveIndex === null ? suggestions.length - 1 : (prevActiveIndex - 1 + suggestions.length) % suggestions.length;
          return nextIndex;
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
        setSuggestions([]);
        setActiveIndex(null);
        break;
      default:
        break;
    }
  };

  return (
    <div role="combobox" aria-haspopup="listbox" aria-expanded={suggestions.length > 0} ref={inputRef}>
      <input
        type="text"
        value={query}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-activedescendant={activeIndex !== null ? `suggestion-${activeIndex}` : undefined}
      />
      {suggestions.length > 0 && (
        <ul
          role="listbox"
          style={{
            position: 'absolute',
            width: '100%',
            border: '1px solid #ccc',
            backgroundColor: '#fff',
            zIndex: 1000,
          }}
        >
          {suggestions.map((suggestion, index) => (
            <li
              key={suggestion}
              role="option"
              id={`suggestion-${index}`}
              onClick={() => {
                onSelect(suggestion);
                setSuggestions([]);
                setActiveIndex(null);
              }}
              style={{
                padding: '8px',
                cursor: 'pointer',
                backgroundColor: index === activeIndex ? '#f0f0f0' : 'transparent',
              }}
            >
              {suggestion}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
