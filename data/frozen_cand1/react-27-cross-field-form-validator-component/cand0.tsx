import React, { useState, useRef, useEffect } from 'react';

// Tricky edge cases:
// - What if startDate is set to a date after endDate, and then endDate is cleared?
// - How should the form handle invalid dates or non-date inputs?
// - What happens if the user tries to submit the form with an empty label?
// - How should the form handle focus when multiple errors are present?

interface DateRangeFormProps {
  onSubmit: (startDate: string, endDate: string, label: string) => void;
}

const DateRangeForm: React.FC<DateRangeFormProps> = ({ onSubmit }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [label, setLabel] = useState('');
  const [startDateError, setStartDateError] = useState('');
  const [endDateError, setEndDateError] = useState('');
  const [labelError, setLabelError] = useState('');
  const startDateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);
  const labelRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (endDate && new Date(endDate) < new Date(startDate)) {
      setEndDateError('End date must be on or after start date');
    } else {
      setEndDateError('');
    }
  }, [startDate, endDate]);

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
    return isValid;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (validateForm()) {
      onSubmit(startDate, endDate, label);
    } else {
      const firstInvalidInput = startDateError ? startDateRef : endDateError ? endDateRef : labelError ? labelRef : null;
      if (firstInvalidInput) {
        firstInvalidInput.current?.focus();
      }
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    const value = event.target.value;
    const name = event.target.name;
    if (name === 'startDate') {
      setStartDate(value);
      if (endDate && new Date(endDate) < new Date(value)) {
        setEndDateError('End date must be on or after start date');
      } else {
        setEndDateError('');
      }
    } else if (name === 'endDate') {
      setEndDate(value);
      if (value && new Date(value) < new Date(startDate)) {
        setEndDateError('End date must be on or after start date');
      } else {
        setEndDateError('');
      }
    } else if (name === 'label') {
      setLabel(value);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="startDate">Start date</label>
        <input
          type="date"
          id="startDate"
          name="startDate"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          onBlur={handleBlur}
          ref={startDateRef}
          aria-describedby={startDateError ? 'startDateError' : ''}
        />
        {startDateError && <div id="startDateError" role="alert">{startDateError}</div>}
      </div>
      <div>
        <label htmlFor="endDate">End date</label>
        <input
          type="date"
          id="endDate"
          name="endDate"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          onBlur={handleBlur}
          ref={endDateRef}
          aria-describedby={endDateError ? 'endDateError' : ''}
        />
        {endDateError && <div id="endDateError" role="alert">{endDateError}</div>}
      </div>
      <div>
        <label htmlFor="label">Label</label>
        <input
          type="text"
          id="label"
          name="label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={handleBlur}
          ref={labelRef}
          aria-describedby={labelError ? 'labelError' : ''}
        />
        {labelError && <div id="labelError" role="alert">{labelError}</div>}
      </div>
      <button type="submit">Submit</button>
    </form>
  );
};

export { DateRangeForm };
