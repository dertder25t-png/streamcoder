import React, { useState, useRef, useEffect } from 'react';

interface AsyncAutocompleteProps {
  fetchSuggestions: (query: string, signal: AbortSignal) => Promise<string[]>;
  onSelect: (suggestion: string) => void;
}

const AsyncAutocomplete: React.FC<AsyncAutocompleteProps> = ({ fetchSuggestions, onSelect }) => {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (abortController) {
        abortController.abort();
      }
    };
  }, []);

  useEffect(() => {
    if (inputValue) {
      const controller = new AbortController();
      setAbortController(controller);

      const fetchData = async () => {
        try {
          const result = await fetchSuggestions(inputValue, controller.signal);
          if (controller.signal.aborted) return;
          setSuggestions(result);
          setActiveIndex(null);
        } catch (error) {
          if (error.name === 'AbortError') return;
          console.error('Error fetching suggestions:', error);
        }
      };

      const timeoutId = setTimeout(fetchData, 1000);

      return () => {
        clearTimeout(timeoutId);
        if (controller) {
          controller.abort();
        }
      };
    } else {
      setSuggestions([]);
      setActiveIndex(null);
    }
  }, [inputValue, fetchSuggestions]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prevIndex) => {
        if (prevIndex === null) return 0;
        if (prevIndex < suggestions.length - 1) return prevIndex + 1;
        return prevIndex;
      });
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prevIndex) => {
        if (prevIndex === null) return suggestions.length - 1;
        if (prevIndex > 0) return prevIndex - 1;
        return prevIndex;
      });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (activeIndex !== null && activeIndex < suggestions.length) {
        onSelect(suggestions[activeIndex]);
        setActiveIndex(null);
        setInputValue('');
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setActiveIndex(null);
    }
  };

  const handleOptionClick = (suggestion: string) => {
    setActiveIndex(null);
    setInputValue(suggestion);
    onSelect(suggestion);
  };

  return (
    <div>
      <input
        type="text"
        role="combobox"
        aria-autocomplete="list"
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
              aria-selected={index === activeIndex}
              onClick={() => handleOptionClick(suggestion)}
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
