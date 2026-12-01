import React, { useState } from 'react';

interface DateRangeFormProps {
  onSubmit: (values: { startDate: string; endDate: string; label: string }) => void;
}

const DateRangeForm: React.FC<DateRangeFormProps> = ({ onSubmit }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [label, setLabel] = useState('');
  const [startDateError, setStartDateError] = useState<string | null>(null);
  const [endDateError, setEndDateError] = useState<string | null>(null);
  const [labelError, setLabelError] = useState<string | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const validateStartDate = (date: string) => {
    if (!date) {
      setStartDateError('Start date is required');
    } else {
      setStartDateError(null);
    }
  };

  const validateEndDate = (date: string) => {
    if (!date) {
      setEndDateError('End date is required');
    } else if (new Date(date) < new Date(startDate)) {
      setEndDateError('End date must be on or after start date');
    } else {
      setEndDateError(null);
    }
  };

  const validateLabel = (value: string) => {
    if (!value) {
      setLabelError('Label is required');
    } else {
      setLabelError(null);
    }
  };

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setStartDate(value);
    validateStartDate(value);
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEndDate(value);
    validateEndDate(value);
  };

  const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLabel(value);
    validateLabel(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    if (!startDateError && !endDateError && !labelError) {
      onSubmit({ startDate, endDate, label });
    } else {
      const inputs = document.querySelectorAll('input');
      inputs.forEach((input) => {
        if (input.getAttribute('aria-describedby') && input.getAttribute('aria-describedby') === 'error-startDate') {
          input.focus();
        }
      });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="startDate">Start date</label>
        <input
          type="date"
          id="startDate"
          value={startDate}
          onChange={handleStartDateChange}
          onBlur={() => validateStartDate(startDate)}
          aria-describedby={startDateError ? 'error-startDate' : undefined}
        />
        {startDateError && <div id="error-startDate">{startDateError}</div>}
      </div>
      <div>
        <label htmlFor="endDate">End date</label>
        <input
          type="date"
          id="endDate"
          value={endDate}
          onChange={handleEndDateChange}
          onBlur={() => validateEndDate(endDate)}
          aria-describedby={endDateError ? 'error-endDate' : undefined}
        />
        {endDateError && <div id="error-endDate">{endDateError}</div>}
      </div>
      <div>
        <label htmlFor="label">Label</label>
        <input
          type="text"
          id="label"
          value={label}
          onChange={handleLabelChange}
          onBlur={() => validateLabel(label)}
          aria-describedby={labelError ? 'error-label' : undefined}
        />
        {labelError && <div id="error-label">{labelError}</div>}
      </div>
      <button type="submit" name="Submit">
        Submit
      </button>
    </form>
  );
};

export { DateRangeForm };
