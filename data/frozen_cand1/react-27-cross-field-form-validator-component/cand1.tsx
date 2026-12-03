import React, { useState, useRef } from 'react';

interface DateRangeFormProps {
  onSubmit: (formData: { startDate: string; endDate: string; label: string }) => void;
}

const DateRangeForm: React.FC<DateRangeFormProps> = ({ onSubmit }) => {
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [label, setLabel] = useState<string>('');
  const [startDateError, setStartDateError] = useState<string>('');
  const [endDateError, setEndDateError] = useState<string>('');
  const [labelError, setLabelError] = useState<string>('');
  const firstInvalidInputRef = useRef<HTMLInputElement | null>(null);

  const validateForm = () => {
    let isValid = true;

    if (!startDate) {
      setStartDateError('Start date is required');
      isValid = false;
    } else {
      setStartDateError('');
    }

    if (!endDate) {
      setEndDateError('End date is required');
      isValid = false;
    } else {
      setEndDateError('');
    }

    if (!label) {
      setLabelError('Label is required');
      isValid = false;
    } else {
      setLabelError('');
    }

    if (endDate && startDate && new Date(endDate) < new Date(startDate)) {
      setEndDateError('End date must be on or after start date');
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (validateForm()) {
      onSubmit({ startDate, endDate, label });
    } else {
      firstInvalidInputRef.current?.focus();
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    if (event.target.name === 'startDate' && endDate && new Date(endDate) < new Date(startDate)) {
      setEndDateError('End date must be on or after start date');
    }
  };

  const clearErrors = () => {
    setStartDateError('');
    setEndDateError('');
    setLabelError('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="startDate">Start date</label>
      <input
        type="date"
        id="startDate"
        name="startDate"
        value={startDate}
        onChange={(e) => {
          setStartDate(e.target.value);
          clearErrors();
        }}
        onBlur={handleBlur}
        aria-describedby={startDateError ? 'startDateError' : undefined}
      />
      {startDateError && <div id="startDateError">{startDateError}</div>}

      <label htmlFor="endDate">End date</label>
      <input
        type="date"
        id="endDate"
        name="endDate"
        value={endDate}
        onChange={(e) => {
          setEndDate(e.target.value);
          clearErrors();
        }}
        onBlur={handleBlur}
        aria-describedby={endDateError ? 'endDateError' : undefined}
      />
      {endDateError && <div id="endDateError">{endDateError}</div>}

      <label htmlFor="label">Label</label>
      <input
        type="text"
        id="label"
        name="label"
        value={label}
        onChange={(e) => {
          setLabel(e.target.value);
          clearErrors();
        }}
        onBlur={() => {
          clearErrors();
        }}
        aria-describedby={labelError ? 'labelError' : undefined}
      />
      {labelError && <div id="labelError">{labelError}</div>}

      <button type="submit">Submit</button>
    </form>
  );
};

export { DateRangeForm };
