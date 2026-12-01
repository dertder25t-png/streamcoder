import React, { useState, useRef } from 'react';

export function TagChipsInput({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      const nextValue = inputValue.trim();
      if (nextValue && !value.some(v => v.toLowerCase() === nextValue.toLowerCase())) {
        onChange([...value, nextValue]);
      }
      setInputValue('');
      inputRef.current?.focus();
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  };

  const handleRemove = (tag: string) => {
    onChange(value.filter(v => v.toLowerCase() !== tag.toLowerCase()));
  };

  const handleBackspace = () => {
    if (inputValue === '') {
      const newValue = [...value];
      newValue.pop();
      onChange(newValue);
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
        onKeyPress={handleBackspace}
        placeholder="Add tags..."
      />
      <div>
        {value.map((tag, index) => (
          <span key={index} style={{ display: 'inline-flex', alignItems: 'center', marginRight: '4px' }}>
            <span>{tag}</span>
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => handleRemove(tag)}
              style={{ marginLeft: '4px', cursor: 'pointer' }}
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
