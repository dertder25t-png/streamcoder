import React, { useState, useRef, useEffect } from 'react';

/**
 * Tricky edge cases:
 * - Handling leading/trailing spaces in tags.
 * - Preventing duplicate tags (case-insensitive).
 * - Ensuring the input is cleared after committing a tag.
 * - Removing the last tag when Backspace is pressed in an empty input.
 */

const TagChipsInput = ({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) => {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const [tags, setTags] = useState(value);

  useEffect(() => {
    setTags(value);
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const trimmedValue = inputValue.trim();
      if (trimmedValue && !tags.includes(trimmedValue.toLowerCase())) {
        onChange([...tags, trimmedValue]);
      }
      setInputValue('');
    }
  };

  const handleBackspace = () => {
    if (inputValue === '') {
      const newTags = [...tags];
      newTags.pop();
      onChange(newTags);
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const newTags = tags.filter(tag => tag.toLowerCase() !== tagToRemove.toLowerCase());
    onChange(newTags);
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={e => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onKeyPress={e => e.key === 'Backspace' && handleBackspace()}
        placeholder="Enter tags..."
      />
      <div>
        {tags.map((tag, index) => (
          <span key={index} style={{ display: 'inline-flex', alignItems: 'center', marginRight: '8px' }}>
            {tag}
            <button
              aria-label={`Remove ${tag}`}
              onClick={() => handleRemoveTag(tag)}
              style={{ marginLeft: '4px', cursor: 'pointer' }}
            >
              ✖️
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};

export { TagChipsInput };
