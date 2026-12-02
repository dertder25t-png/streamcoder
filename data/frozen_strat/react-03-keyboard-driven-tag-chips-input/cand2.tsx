import React, { useState, useRef } from 'react';

interface TagChipsInputProps {
  value: string[];
  onChange: (next: string[]) => void;
}

const TagChipsInput: React.FC<TagChipsInputProps> = ({ value, onChange }) => {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      const trimmedValue = inputValue.trim();
      if (trimmedValue && !value.some(tag => tag.toLowerCase() === trimmedValue.toLowerCase())) {
        onChange([...value, trimmedValue]);
        setInputValue('');
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onChange(value.filter(tag => tag.toLowerCase() !== tagToRemove.toLowerCase()));
  };

  const handleBackspace = () => {
    if (inputValue === '') {
      const lastTag = value.pop();
      if (lastTag) {
        onChange([...value]);
      }
    }
  };

  return (
    <div>
      <input
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onKeyPress={(e) => e.key === 'Backspace' && handleBackspace()}
        ref={inputRef}
        aria-label="Enter or comma to add tags, backspace to remove last tag"
      />
      {value.map((tag, index) => (
        <span key={index} className="chip">
          {tag}
          <button
            onClick={() => handleRemoveTag(tag)}
            aria-label={`Remove ${tag}`}
            className="remove-button"
          >
            X
          </button>
        </span>
      ))}
    </div>
  );
};

export { TagChipsInput };
