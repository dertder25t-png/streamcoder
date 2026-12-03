import React, { useState, useCallback } from 'react';

// Tricky edge cases:
// - Handling pasted text that exceeds maxLength
// - Ensuring the counter updates correctly on every keystroke
// - Disabling the submit button when the trimmed value is empty or exceeds maxLength
// - Resetting the counter and enabling the submit button when the textarea is cleared

export const LimitedTextArea = ({ maxLength, warnAt, onSubmit }: { maxLength: number; warnAt: number; onSubmit: (value: string) => void }) => {
  const [value, setValue] = useState('');

  const handleChange = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(event.target.value);
  }, []);

  const handleSubmit = useCallback(() => {
    const trimmedValue = value.trim();
    if (trimmedValue && trimmedValue.length <= maxLength) {
      onSubmit(trimmedValue);
    }
  }, [value, onSubmit, maxLength]);

  const remaining = maxLength - value.length;
  const counterClass = remaining <= warnAt ? 'warning' : remaining < 0 ? 'error' : '';

  return (
    <div>
      <textarea value={value} onChange={handleChange} />
      <div data-state={counterClass}>
        {remaining} characters left
      </div>
      <button onClick={handleSubmit} disabled={value.trim().length === 0 || value.length > maxLength}>
        Submit
      </button>
    </div>
  );
};
