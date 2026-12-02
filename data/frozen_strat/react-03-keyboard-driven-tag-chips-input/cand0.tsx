import React, { useState, useRef, useEffect } from 'react';

interface TagChipsInputProps {
  value: string[];
  onChange: (next: string[]) => void;
}

const TagChipsInput: React.FC<TagChipsInputProps> = ({ value, onChange }) => {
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
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const updatedValue = value.filter(tag => tag.toLowerCase() !== tagToRemove.toLowerCase());
    onChange(updatedValue);
  };

  const handleBackspace = () => {
    if (inputValue === '') {
      const updatedValue = value.slice(0, -1);
      onChange(updatedValue);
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
        onKeyPress={(event) => event.key === 'Backspace' && handleBackspace()}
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

export { TagChipsInput };
