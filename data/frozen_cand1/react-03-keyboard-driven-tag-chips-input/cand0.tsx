import React, { useState, useRef, useEffect } from 'react';

// Tricky edge cases:
// - Handling multiple consecutive commas or spaces
// - Ensuring uniqueness is case-insensitive
// - Managing focus and selection when adding/removing tags
// - Handling input with non-standard characters

export const TagChipsInput = ({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) => {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      const trimmedValue = inputValue.trim();
      if (trimmedValue && !value.some(tag => tag.toLowerCase() === trimmedValue.toLowerCase())) {
        onChange([...value, trimmedValue]);
      }
      setInputValue('');
    } else if (event.key === 'Backspace' && !inputValue) {
      event.preventDefault();
      onChange(value.slice(0, -1));
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onChange(value.filter(tag => tag.toLowerCase() !== tagToRemove.toLowerCase()));
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder="Add tags..."
      />
      <div>
        {value.map((tag, index) => (
          <span key={index} style={{ display: 'inline-block', margin: '2px' }}>
            {tag}
            <button
              onClick={() => handleRemoveTag(tag)}
              aria-label={`Remove ${tag}`}
              style={{ marginLeft: '4px', cursor: 'pointer' }}
            >
              X
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};
