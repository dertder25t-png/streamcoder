import React, { useState, useEffect, useRef } from 'react';

interface AsyncAutocompleteProps {
  fetchSuggestions: (query: string, signal: AbortSignal) => Promise<string[]>;
  onSelect: (suggestion: string) => void;
}

const AsyncAutocomplete: React.FC<AsyncAutocompleteProps> = ({ fetchSuggestions, onSelect }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const handleFetch = async () => {
      try {
        const result = await fetchSuggestions(query, controller.signal);
        if (abortControllerRef.current !== controller) return; // stale request
        setSuggestions(result);
        setActiveIndex(null); // reset active index when new results come in
      } catch (error) {
        if (error instanceof Error) {
          console.error(`Fetch error: ${error.name} - ${error.message}`);
        }
      }
    };

    const debouncedFetch = debounce(handleFetch, 1000);
    debouncedFetch();

    return () => {
      controller.abort();
      abortControllerRef.current = null;
    };
  }, [query, fetchSuggestions]);

  useEffect(() => {
    if (activeIndex !== null && suggestions.length > 0) {
      inputRef.current?.setAttribute('aria-activedescendant', `suggestion-${activeIndex}`);
    } else {
      inputRef.current?.removeAttribute('aria-activedescendant');
    }
  }, [activeIndex, suggestions]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex((prevIndex) => (prevIndex === null ? 0 : (prevIndex + 1) % suggestions.length));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex((prevIndex) => (prevIndex === null ? suggestions.length - 1 : (prevIndex - 1 + suggestions.length) % suggestions.length));
        break;
      case 'Enter':
        if (activeIndex !== null && suggestions.length > 0) {
          onSelect(suggestions[activeIndex]);
        }
        break;
      case 'Escape':
        setActiveIndex(null);
        break;
      default:
        break;
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    setActiveIndex(null);
  };

  const debouncedHandleInputChange = debounce(handleInputChange, 1000);

  const suggestionElements = suggestions.map((suggestion, index) => (
    <li
      key={suggestion}
      id={`suggestion-${index}`}
      role="option"
      aria-selected={activeIndex === index ? 'true' : 'false'}
      onClick={() => {
        onSelect(suggestion);
        setActiveIndex(null);
      }}
    >
      {suggestion}
    </li>
  ));

  return (
    <div>
      <input
        type="text"
        role="combobox"
        aria-expanded={suggestions.length > 0 ? 'true' : 'false'}
        aria-owns={suggestions.length > 0 ? 'suggestion-list' : ''}
        aria-activedescendant={activeIndex !== null ? `suggestion-${activeIndex}` : ''}
        value={query}
        onChange={debouncedHandleInputChange}
        onKeyDown={handleKeyDown}
        ref={inputRef}
      />
      {suggestions.length > 0 && (
        <ul
          role="listbox"
          id="suggestion-list"
        >
          {suggestionElements}
        </ul>
      )}
    </div>
  );
};

export { AsyncAutocomplete };

// Edge cases to consider:
// - What if the user types quickly and the server responds slowly?
// - How should the component handle unmounting while a request is in progress?
// - What if the user navigates to an option and then deletes the input?

// Boundary inputs:
// - Empty query
// - Query that returns no results

// Cleanup requirements:
// - Abort the fetch request when the component unmounts
// - Clear the active index when the component unmounts
