import React, { useState, useRef } from 'react';

interface DateRangeFormProps {
  onSubmit: (data: { startDate: string; endDate: string; label: string }) => void;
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

  const validateDate = (date: string) => {
    if (date === '') return 'Date is required';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'Invalid date format';
    return '';
  };

  const validateOrder = () => {
    if (endDate && startDate && new Date(endDate) < new Date(startDate)) {
      setEndDateError('End date must be on or after start date');
      return false;
    }
    setEndDateError('');
    return true;
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const target = e.target;
    if (target.name === 'startDate') {
      setStartDateError(validateDate(target.value));
    } else if (target.name === 'endDate') {
      setEndDateError(validateDate(target.value));
      validateOrder();
    } else if (target.name === 'label') {
      setLabelError(target.value.trim() === '' ? 'Label is required' : '');
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors = [
      validateDate(startDate),
      validateDate(endDate),
      validateOrder(),
      label.trim() === '' ? 'Label is required' : '',
    ].filter(Boolean);

    if (errors.length > 0) {
      errors.forEach((error, index) => {
        if (index === 0) {
          startDateRef.current?.focus();
        } else if (index === 1) {
          endDateRef.current?.focus();
        } else if (index === 2) {
          endDateRef.current?.focus();
        } else if (index === 3) {
          labelRef.current?.focus();
        }
      });
      return;
    }

    onSubmit({ startDate, endDate, label });
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="startDate">Start date</label>
      <input
        type="date"
        id="startDate"
        name="startDate"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
        onBlur={handleBlur}
        aria-invalid={startDateError ? 'true' : 'false'}
        aria-describedby={startDateError ? 'startDateError' : ''}
      />
      {startDateError && <div id="startDateError" role="alert">{startDateError}</div>}

      <label htmlFor="endDate">End date</label>
      <input
        type="date"
        id="endDate"
        name="endDate"
        value={endDate}
        onChange={(e) => setEndDate(e.target.value)}
        onBlur={handleBlur}
        aria-invalid={endDateError ? 'true' : 'false'}
        aria-describedby={endDateError ? 'endDateError' : ''}
      />
      {endDateError && <div id="endDateError" role="alert">{endDateError}</div>}

      <label htmlFor="label">Label</label>
      <input
        type="text"
        id="label"
        name="label"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        onBlur={handleBlur}
        aria-invalid={labelError ? 'true' : 'false'}
        aria-describedby={labelError ? 'labelError' : ''}
      />
      {labelError && <div id="labelError" role="alert">{labelError}</div>}

      <button type="submit">Submit</button>
    </form>
  );
};

export { DateRangeForm };
