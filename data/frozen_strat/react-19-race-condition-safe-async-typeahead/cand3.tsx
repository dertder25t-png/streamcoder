import React, { useState, useEffect, useRef } from 'react';

type AsyncAutocompleteProps = {
  fetchSuggestions: (query: string, signal: AbortSignal) => Promise<string[]>;
  onSelect: (suggestion: string) => void;
};

const AsyncAutocomplete: React.FC<AsyncAutocompleteProps> = ({ fetchSuggestions, onSelect }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const handleFetch = async () => {
      try {
        const response = await fetchSuggestions(query, abortController.signal);
        if (!abortControllerRef.current || abortControllerRef.current.signal.aborted) return;
        setSuggestions(response);
        setActiveIndex(0);
      } catch (error) {
        if (error instanceof Error) {
          console.error(`Error fetching suggestions: ${error.name} - ${error.message}`);
        }
      }
    };

    const debounce = setTimeout(handleFetch, 1000);
    return () => {
      clearTimeout(debounce);
      abortControllerRef.current?.abort();
    };
  }, [query, fetchSuggestions]);

  useEffect(() => {
    if (activeIndex === null) {
      inputRef.current?.setAttribute('aria-activedescendant', '');
    } else {
      const option = document.getElementById(`option-${activeIndex}`);
      if (option) {
        inputRef.current?.setAttribute('aria-activedescendant', option.id);
        option.focus();
      }
    }
  }, [activeIndex]);

  useEffect(() => {
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      const { key } = e;
      if (key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => {
          if (prev === null || prev === suggestions.length - 1) return 0;
          return prev + 1;
        });
      } else if (key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => {
          if (prev === null || prev === 0) return suggestions.length - 1;
          return prev - 1;
        });
      } else if (key === 'Enter' && activeIndex !== null) {
        e.preventDefault();
        onSelect(suggestions[activeIndex]);
      } else if (key === 'Escape') {
        e.preventDefault();
        setActiveIndex(null);
      }
    };

    inputRef.current?.addEventListener('keydown', handleKeyDown);
    return () => {
      inputRef.current?.removeEventListener('keydown', handleKeyDown);
    };
  }, [suggestions, onSelect]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setActiveIndex(0);
  };

  return (
    <div role="combobox" aria-expanded={suggestions.length > 0}>
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={handleInputChange}
        aria-activedescendant={activeIndex !== null ? `option-${activeIndex}` : ''}
      />
      {suggestions.length > 0 && (
        <ul role="listbox">
          {suggestions.map((suggestion, index) => (
            <li
              key={index}
              id={`option-${index}`}
              role="option"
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
