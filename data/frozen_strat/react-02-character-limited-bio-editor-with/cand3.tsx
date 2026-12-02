import React, { useState } from 'react';

interface LimitedTextAreaProps {
  maxLength: number;
  warnAt: number;
  onSubmit: (value: string) => void;
}

const LimitedTextArea: React.FC<LimitedTextAreaProps> = ({ maxLength, warnAt, onSubmit }) => {
  const [value, setValue] = useState('');

  const handleInputChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(event.target.value);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedValue = value.trim();
    if (trimmedValue && trimmedValue.length <= maxLength) {
      onSubmit(trimmedValue);
    }
  };

  const remaining = maxLength - value.length;

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        value={value}
        onChange={handleInputChange}
        maxLength={maxLength}
        rows={4}
      />
      <div data-state={remaining <= 0 ? 'error' : remaining <= warnAt ? 'warning' : null}>
        {`${remaining} characters left`}
      </div>
      <button type="submit" disabled={value.trim().length === 0 || value.length > maxLength}>
        Submit
      </button>
    </form>
  );
};

export { LimitedTextArea };
