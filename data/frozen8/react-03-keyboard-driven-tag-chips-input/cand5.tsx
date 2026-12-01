import React, { useState } from 'react';

export const TagChipsInput = ({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) => {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      const trimmedValue = inputValue.trim();
      if (trimmedValue && !value.some(tag => tag.toLowerCase() === trimmedValue.toLowerCase())) {
        onChange([...value, trimmedValue]);
      }
      setInputValue('');
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const newTags = value.filter(tag => tag.toLowerCase() !== tagToRemove.toLowerCase());
    onChange(newTags);
  };

  return (
    <div>
      <input
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder="Add tags..."
      />
      {value.map((tag, index) => (
        <div key={index}>
          <span>{tag}</span>
          <button onClick={() => handleRemoveTag(tag)} aria-label={`Remove ${tag}`}>
            X
          </button>
        </div>
      ))}
    </div>
  );
};
