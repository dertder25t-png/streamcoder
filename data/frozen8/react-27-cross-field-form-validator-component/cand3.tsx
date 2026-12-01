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

  const validateStartDate = () => {
    if (!startDate) {
      setStartDateError('Start date is required');
    } else {
      setStartDateError('');
    }
  };

  const validateEndDate = () => {
    if (!endDate) {
      setEndDateError('End date is required');
    } else if (new Date(endDate) < new Date(startDate)) {
      setEndDateError('End date must be on or after Start date');
    } else {
      setEndDateError('');
    }
  };

  const validateLabel = () => {
    if (!label) {
      setLabelError('Label is required');
    } else {
      setLabelError('');
    }
  };

  const validateForm = () => {
    validateStartDate();
    validateEndDate();
    validateLabel();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    validateForm();
    if (!startDateError && !endDateError && !labelError) {
      onSubmit({ startDate, endDate, label });
    } else {
      if (startDateError) startDateRef.current?.focus();
      else if (endDateError) endDateRef.current?.focus();
      else if (labelError) labelRef.current?.focus();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="start-date">Start date</label>
        <input
          type="date"
          id="start-date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          onBlur={validateStartDate}
          ref={startDateRef}
          aria-describedby={startDateError ? 'start-date-error' : undefined}
        />
        {startDateError && <div id="start-date-error" role="alert">{startDateError}</div>}
      </div>
      <div>
        <label htmlFor="end-date">End date</label>
        <input
          type="date"
          id="end-date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          onBlur={validateEndDate}
          ref={endDateRef}
          aria-describedby={endDateError ? 'end-date-error' : undefined}
        />
        {endDateError && <div id="end-date-error" role="alert">{endDateError}</div>}
      </div>
      <div>
        <label htmlFor="label">Label</label>
        <input
          type="text"
          id="label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={validateLabel}
          ref={labelRef}
          aria-describedby={labelError ? 'label-error' : undefined}
        />
        {labelError && <div id="label-error" role="alert">{labelError}</div>}
      </div>
      <button type="submit">Submit</button>
    </form>
  );
};

export { DateRangeForm };
