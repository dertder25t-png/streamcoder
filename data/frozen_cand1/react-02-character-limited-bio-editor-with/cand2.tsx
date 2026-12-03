import React, { useState, useEffect } from 'react';

// Trickiest edge cases:
// - Handling pasted text that exceeds maxLength
// - Ensuring the remaining character count is accurate
// - Managing the state of the submit button
// - Handling the warning and error states correctly

export function LimitedTextArea({ maxLength, warnAt, onSubmit }: {
  maxLength: number;
  warnAt: number;
  onSubmit: (value: string) => void;
}) {
  const [value, setValue] = useState('');
  const remaining = maxLength - value.length;

  useEffect(() => {
    // Cleanup is not necessary in this case as there are no subscriptions or timers
  }, []);

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(event.target.value);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedValue = value.trim();
    if (trimmedValue && trimmedValue.length <= maxLength) {
      onSubmit(trimmedValue);
    }
  };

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
        {remaining <= warnAt && remaining >= 0 && (
          <span data-state="warning"> (warning)</span>
        )}
        {remaining < 0 && <span data-state="error"> (error)</span>}
      </div>
      <button type="submit" disabled={value.trim().length === 0 || value.length > maxLength}>
        Submit
      </button>
    </form>
  );
}
