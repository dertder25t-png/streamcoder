import React, { useState } from 'react';

interface LimitedTextAreaProps {
  maxLength: number;
  warnAt: number;
  onSubmit: (value: string) => void;
}

const LimitedTextArea: React.FC<LimitedTextAreaProps> = ({ maxLength, warnAt, onSubmit }) => {
  const [value, setValue] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextValue = e.target.value;
    setValue(nextValue);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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
        rows={4}
      />
      <div>
        <span>{remaining} characters left</span>
        <button type="submit" disabled={value.trim().length === 0 || value.length > maxLength}>
          Submit
        </button>
      </div>
      <div>
        <span data-state={state}>
          {state === 'error' ? 'Error: exceeds maximum length' : state === 'warning' ? 'Warning: nearing maximum length' : ''}
        </span>
      </div>
    </form>
  );
};

export { LimitedTextArea };
