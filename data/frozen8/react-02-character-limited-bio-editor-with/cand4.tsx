import React, { useState, useCallback } from 'react';

export function LimitedTextArea({ maxLength, warnAt, onSubmit }: {
  maxLength: number;
  warnAt: number;
  onSubmit: (value: string) => void;
}): JSX.Element {
  const [value, setValue] = useState<string>('');

  const handleChange = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(event.target.value);
  }, []);

  const handleSubmit = useCallback(() => {
    if (value.trim() && value.length <= maxLength) {
      onSubmit(value);
    }
  }, [value, onSubmit, maxLength]);

  const remaining = maxLength - value.length;
  const isWarning = remaining <= warnAt;
  const isError = remaining < 0;

  return (
    <div>
      <textarea
        value={value}
        onChange={handleChange}
        rows={4}
        cols={50}
      />
      <div>
        {remaining} characters left
        {isWarning && <span data-state="warning"> (warning)</span>}
        {isError && <span data-state="error"> (error)</span>}
      </div>
      <button
        onClick={handleSubmit}
        disabled={value.trim() === '' || value.length > maxLength}
      >
        Submit
      </button>
    </div>
  );
}
