import React, { useState, useRef, useEffect } from 'react';

interface AsyncAutocompleteProps {
  fetchSuggestions: (query: string, signal: AbortSignal) => Promise<string[]>;
  onSelect: (suggestion: string) => void;
}

const AsyncAutocomplete: React.FC<AsyncAutocompleteProps> = ({ fetchSuggestions, onSelect }) => {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortController = useRef<AbortController | null>(null);

  useEffect(() => {
    // Clean up previous abort controller
    if (abortController.current) {
      abortController.current.abort();
    }

    // Create a new abort controller
    abortController.current = new AbortController();

    const fetchData = async () => {
      try {
        const result = await fetchSuggestions(inputValue, abortController.current.signal);
        if (abortController.current.signal.aborted) {
          return;
        }
        setSuggestions(result);
        setActiveIndex(null); // Reset active index when new suggestions arrive
      } catch (error: unknown) {
        if (error instanceof Error) {
          console.error(`Error fetching suggestions: ${error.name} - ${error.message}`);
        }
      }
    };

    const debouncedFetchData = debounce(fetchData, 1000);
    debouncedFetchData();

    return () => {
      if (abortController.current) {
        abortController.current.abort();
      }
    };
  }, [inputValue, fetchSuggestions]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex(prevIndex => (prevIndex === null || prevIndex === suggestions.length - 1) ? 0 : prevIndex + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex(prevIndex => (prevIndex === null || prevIndex === 0) ? suggestions.length - 1 : prevIndex - 1);
        break;
      case 'Enter':
        event.preventDefault();
        if (activeIndex !== null && activeIndex < suggestions.length) {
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

  const handleOptionClick = (suggestion: string) => {
    onSelect(suggestion);
    setActiveIndex(null);
  };

  const debounce = (func: (...args: any[]) => void, wait: number) => {
    let timeoutId: NodeJS.Timeout | null = null;
    return (...args: any[]) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(() => func(...args), wait);
    };
  };

  return (
    <div>
      <input
        type="text"
        role="combobox"
        aria-expanded={suggestions.length > 0}
        aria-activedescendant={activeIndex !== null ? `option-${activeIndex}` : undefined}
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        ref={inputRef}
      />
      {suggestions.length > 0 && (
        <ul role="listbox">
          {suggestions.map((suggestion, index) => (
            <li
              key={index}
              role="option"
              id={`option-${index}`}
              onClick={() => handleOptionClick(suggestion)}
              aria-selected={index === activeIndex}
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
