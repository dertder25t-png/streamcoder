import React, { useState } from 'react';

interface TagChipsInputProps {
  value: string[];
  onChange: (next: string[]) => void;
}

const TagChipsInput: React.FC<TagChipsInputProps> = ({ value, onChange }) => {
  const [input, setInput] = useState('');

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      const newTag = input.trim();
      if (newTag && !value.some(v => v.toLowerCase() === newTag.toLowerCase())) {
        onChange([...value, newTag]);
      }
      setInput('');
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInput(event.target.value);
  };

  const handleRemoveClick = (tagToRemove: string) => {
    onChange(value.filter(tag => tag.toLowerCase() !== tagToRemove.toLowerCase()));
  };

  return (
    <div>
      <input
        type="text"
        value={input}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder="Add tags (comma or enter)"
        aria-label="Add tags"
      />
      <div>
        {value.map((tag, index) => (
          <span key={index}>
            {tag}
            <button
              type="button"
              onClick={() => handleRemoveClick(tag)}
              aria-label={`Remove ${tag}`}
            >
              X
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};

export { TagChipsInput };
