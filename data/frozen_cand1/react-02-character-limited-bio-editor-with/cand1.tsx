import React, { useState } from 'react';

interface LimitedTextAreaProps {
  maxLength: number;
  warnAt: number;
  onSubmit: (value: string) => void;
}

export const LimitedTextArea: React.FC<LimitedTextAreaProps> = ({ maxLength, warnAt, onSubmit }) => {
  const [value, setValue] = useState<string>('');

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = event.target.value;
    setValue(newValue);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedValue = value.trim();
    if (trimmedValue && trimmedValue.length <= maxLength) {
      onSubmit(trimmedValue);
    }
  };

  const remaining = maxLength - value.length;
  const state = remaining <= 0 ? 'error' : remaining <= warnAt ? 'warning' : 'normal';

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        value={value}
        onChange={handleChange}
        maxLength={maxLength}
        required
      />
      <div>
        {remaining} characters left
        <span data-state={state} style={{ color: state === 'error' ? 'red' : state === 'warning' ? 'orange' : 'black' }}>
          {state === 'error' ? ' (exceeds limit)' : state === 'warning' ? ' (approaching limit)' : ''}
        </span>
      </div>
      <button type="submit" disabled={value.trim().length === 0 || value.length > maxLength}>
        Submit
      </button>
    </form>
  );
};
