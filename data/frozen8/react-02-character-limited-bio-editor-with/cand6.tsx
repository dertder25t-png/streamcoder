import React, { useState } from 'react';

interface LimitedTextAreaProps {
  maxLength: number;
  warnAt: number;
  onSubmit: (value: string) => void;
}

const LimitedTextArea: React.FC<LimitedTextAreaProps> = ({ maxLength, warnAt, onSubmit }) => {
  const [value, setValue] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedValue = value.trim();
    if (trimmedValue && trimmedValue.length <= maxLength) {
      onSubmit(trimmedValue);
    }
  };

  const remaining = maxLength - value.length;
  const isWarning = remaining <= warnAt;
  const isError = remaining < 0;

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        value={value}
        onChange={handleChange}
        rows={4}
        maxLength={maxLength}
        required
      />
      <div>
        <span
          data-state={isError ? 'error' : isWarning ? 'warning' : undefined}
        >
          {remaining} characters left
        </span>
      </div>
      <button type="submit" disabled={remaining < 0 || value.trim() === ''}>
        Submit
      </button>
    </form>
  );
};

export { LimitedTextArea };
