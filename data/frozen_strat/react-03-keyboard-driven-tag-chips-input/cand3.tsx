import React, { useState, useRef, useCallback } from 'react';

type TagChipsInputProps = {
  value: string[];
  onChange: (next: string[]) => void;
};

const TagChipsInput: React.FC<TagChipsInputProps> = ({ value, onChange }) => {
  const [inputValue, setInputValue] = useState('');
  const [tags, setTags] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  }, []);

  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      const trimmedInput = inputValue.trim();
      if (trimmedInput && !tags.some(tag => tag.toLowerCase() === trimmedInput.toLowerCase())) {
        setTags([...tags, trimmedInput]);
        setInputValue('');
      }
      event.preventDefault();
    } else if (event.key === 'Backspace' && !inputValue) {
      setTags(tags.slice(0, -1));
    }
  }, [inputValue, tags]);

  const handleRemoveTag = useCallback((tagToRemove: string) => {
    setTags(tags.filter(tag => tag.toLowerCase() !== tagToRemove.toLowerCase()));
  }, [tags]);

  return (
    <div>
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder="Add tags (comma or enter)"
      />
      <div>
        {tags.map((tag, index) => (
          <span key={index}>
            {tag}
            <button
              type="button"
              onClick={() => handleRemoveTag(tag)}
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
