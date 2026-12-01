import React, { useState, useRef } from 'react';

interface LimitedTextAreaProps {
  maxLength: number;
  warnAt: number;
  onSubmit: (value: string) => void;
}

export const LimitedTextArea: React.FC<LimitedTextAreaProps> = ({ maxLength, warnAt, onSubmit }) => {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setValue(newValue);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (value.trim() && value.length <= maxLength) {
      onSubmit(value);
      setValue(''); // Clear the textarea after submission
      textareaRef.current?.focus(); // Refocus the textarea
    }
  };

  const remaining = maxLength - value.length;
  const state = remaining <= 0 ? 'error' : remaining <= warnAt ? 'warning' : 'normal';

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        maxLength={maxLength}
        rows={4}
        placeholder="Type here..."
      />
      <div>
        <span
          data-state={state}
        >{`${remaining} characters left`}</span>
        <button type="submit" disabled={value.trim() === '' || value.length > maxLength}>
          Submit
        </button>
      </div>
    </form>
  );
};
