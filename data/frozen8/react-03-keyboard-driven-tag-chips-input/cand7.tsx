import React, { useState, useRef, useCallback } from 'react';

export const TagChipsInput = ({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) => {
  const [inputValue, setInputValue] = useState('');
  const [tags, setTags] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  }, []);

  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      const newTag = inputValue.trim().toLowerCase();
      if (newTag && !tags.some(tag => tag.toLowerCase() === newTag)) {
        setTags([...tags, newTag]);
        setInputValue('');
      }
    }
  }, [inputValue, tags]);

  const handleRemoveTag = useCallback((tagToRemove: string) => {
    setTags(tags.filter(tag => tag.toLowerCase() !== tagToRemove.toLowerCase()));
  }, [tags]);

  const handleBackspace = useCallback(() => {
    if (inputValue.trim() === '') {
      event.preventDefault();
      setTags(tags.slice(0, -1));
    }
  }, [inputValue, tags]);

  const handleBlur = useCallback(() => {
    if (inputValue.trim() !== '') {
      const newTag = inputValue.trim().toLowerCase();
      if (!tags.some(tag => tag.toLowerCase() === newTag)) {
        setTags([...tags, newTag]);
      }
    }
    setInputValue('');
  }, [inputValue, tags]);

  return (
    <div>
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onKeyUp={handleBackspace}
        onBlur={handleBlur}
        placeholder="Add tags..."
      />
      <div>
        {tags.map((tag, index) => (
          <span key={index} style={{ margin: '4px', padding: '4px 8px', background: '#f0f0f0', borderRadius: '4px' }}>
            {tag}
            <button
              aria-label={`Remove ${tag}`}
              onClick={() => handleRemoveTag(tag)}
              style={{ marginLeft: '4px', background: '#ff6347', border: 'none', color: 'white', borderRadius: '4px' }}
            >
              X
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};
