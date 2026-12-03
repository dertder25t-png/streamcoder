import React, { useState, useRef } from 'react';

// Tricky edge cases:
// - Handling multiple consecutive commas or spaces
// - Ensuring no duplicate tags (case-insensitive)
// - Removing tags with Backspace when input is empty
// - Accessibility with a11y remove button

export function TagChipsInput({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
    const [inputValue, setInputValue] = useState('');
    const [tags, setTags] = useState<string[]>(value);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const trimmedValue = inputValue.trim();
            if (trimmedValue && !tags.some(tag => tag.toLowerCase() === trimmedValue.toLowerCase())) {
                setTags([...tags, trimmedValue]);
                setInputValue('');
            }
        }
    };

    const handleRemoveTag = (tagToRemove: string) => {
        setTags(tags.filter(tag => tag.toLowerCase() !== tagToRemove.toLowerCase()));
    };

    const handleBackspace = () => {
        if (inputValue === '') {
            if (tags.length > 0) {
                const lastTag = tags[tags.length - 1];
                setTags(tags.slice(0, -1));
                onChange(tags.slice(0, -1));
            }
        }
    };

    React.useEffect(() => {
        setInputValue('');
    }, [tags]);

    React.useEffect(() => {
        if (inputRef.current) {
            inputRef.current.value = inputValue;
        }
    }, [inputValue]);

    return (
        <div>
            <input
                type="text"
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onKeyPress={(e) => e.key === 'Backspace' && handleBackspace()}
                ref={inputRef}
            />
            <div>
                {tags.map((tag, index) => (
                    <span key={index}>
                        {tag}
                        <button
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
}
