import React, { useState, useRef } from 'react';

export const TagChipsInput = ({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) => {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const trimmedValue = inputValue.trim();
      if (trimmedValue && !value.some(v => v.toLowerCase() === trimmedValue.toLowerCase())) {
        onChange([...value, trimmedValue]);
      }
      setInputValue('');
      inputRef.current?.focus();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleRemoveTag = (tag: string) => {
    const newTags = value.filter(v => v.toLowerCase() !== tag.toLowerCase());
    onChange(newTags);
  };

  const handleBackspace = () => {
    if (inputValue === '') {
      const newTags = value.slice(0, -1);
      onChange(newTags);
    } else {
      setInputValue(inputValue.slice(0, -1));
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onKeyUp={handleBackspace}
        aria-label="Add tag"
      />
      <div>
        {value.map((tag, index) => (
          <span key={index}>
            {tag}
            <button onClick={() => handleRemoveTag(tag)} aria-label={`Remove ${tag}`}>
              Remove
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};
