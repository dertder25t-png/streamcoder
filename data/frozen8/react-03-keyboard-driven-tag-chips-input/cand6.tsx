import React, { useState, useRef } from 'react';

export const TagChipsInput = ({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) => {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addTag(inputValue);
    }
  };

  const addTag = (tag: string) => {
    if (tag.trim() && !value.some(v => v.toLowerCase() === tag.toLowerCase())) {
      onChange([...value, tag.trim()]);
      setInputValue('');
      inputRef.current?.focus();
    }
  };

  const removeTag = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const handleInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  };

  const handleBackspace = () => {
    if (inputValue === '') {
      removeTag(value.length - 1);
    }
  };

  return (
    <div>
      <input
        type="text"
        value={inputValue}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        onKeyPress={handleBackspace}
        ref={inputRef}
        placeholder="Add tags..."
      />
      <div>
        {value.map((tag, index) => (
          <span key={index} className="chip">
            {tag}
            <button
              onClick={() => removeTag(index)}
              aria-label={`Remove ${tag}`}
              className="remove-button"
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <style jsx>
        {`
          .chip {
            display: inline-flex;
            align-items: center;
            background-color: #f0f0f0;
            border-radius: 16px;
            padding: 4px 8px;
            margin: 2px;
          }
          .remove-button {
            margin-left: 4px;
            border: none;
            background-color: transparent;
            cursor: pointer;
          }
        `}
      </style>
    </div>
  );
};
