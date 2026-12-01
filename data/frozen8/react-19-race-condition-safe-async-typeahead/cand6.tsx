import React, { useState, useEffect, useRef } from 'react';

interface AsyncAutocompleteProps {
  fetchSuggestions: (query: string, signal: AbortSignal) => Promise<string[]>;
  onSelect: (suggestion: string) => void;
}

const AsyncAutocomplete: React.FC<AsyncAutocompleteProps> = ({ fetchSuggestions, onSelect }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const abortController = useRef<AbortController>(new AbortController());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = abortController.current;
    const timer = setTimeout(async () => {
      try {
        const newSuggestions = await fetchSuggestions(query, controller.signal);
        if (!controller.signal.aborted) {
          setSuggestions(newSuggestions);
          setActiveIndex(null);
        }
      } catch (error) {
        if (!(error instanceof DOMException)) {
          console.error('Error fetching suggestions:', error);
        }
      }
    }, 1000);

    return () => {
      clearTimeout(timer);
      controller.abort();
      abortController.current = new AbortController();
    };
  }, [query, fetchSuggestions]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.setAttribute('aria-activedescendant', suggestions[activeIndex] ? `suggestion-${activeIndex}` : '');
    }
  }, [activeIndex, suggestions]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex(prevIndex => (prevIndex === null ? 0 : (prevIndex + 1) % suggestions.length));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex(prevIndex => (prevIndex === null ? suggestions.length - 1 : (prevIndex - 1 + suggestions.length) % suggestions.length));
        break;
      case 'Enter':
        event.preventDefault();
        if (suggestions[activeIndex] !== undefined) {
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

  const handleOptionClick = (index: number) => {
    setActiveIndex(index);
    onSelect(suggestions[index]);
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
        aria-activedescendant={suggestions[activeIndex] ? `suggestion-${activeIndex}` : ''}
        ref={inputRef}
      />
      {suggestions.length > 0 && (
        <ul role="listbox">
          {suggestions.map((suggestion, index) => (
            <li
              key={suggestion}
              id={`suggestion-${index}`}
              role="option"
              onClick={() => handleOptionClick(index)}
              aria-selected={activeIndex === index}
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
