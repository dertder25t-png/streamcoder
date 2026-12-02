import React, { useState, useEffect } from 'react';

interface LimitedTextAreaProps {
  maxLength: number;
  warnAt: number;
  onSubmit: (value: string) => void;
}

const LimitedTextArea: React.FC<LimitedTextAreaProps> = ({ maxLength, warnAt, onSubmit }) => {
  const [value, setValue] = useState('');

  useEffect(() => {
    return () => {
      // Cleanup if needed
    };
  }, []);

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = event.target.value;
    setValue(newValue);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (value.trim() && value.length <= maxLength) {
      onSubmit(value);
    }
  };

  const remaining = maxLength - value.length;
  const isWarning = remaining <= warnAt;
  const isError = remaining < 0;
  const isButtonDisabled = value.trim() === '' || value.length > maxLength;

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        value={value}
        onChange={handleChange}
        maxLength={maxLength}
        placeholder="Type here..."
      />
      <div>
        <span
          data-state={isWarning ? 'warning' : isError ? 'error' : undefined}
        >
          {remaining} characters left
        </span>
      </div>
      <button type="submit" disabled={isButtonDisabled}>
        Submit
      </button>
    </form>
  );
};

export { LimitedTextArea };
