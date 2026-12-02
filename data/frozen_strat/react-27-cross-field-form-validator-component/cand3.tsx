import React, { useState, useRef } from 'react';

type DateRangeFormProps = {
  onSubmit: (values: { startDate: string; endDate: string; label: string }) => void;
};

const DateRangeForm: React.FC<DateRangeFormProps> = ({ onSubmit }) => {
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [label, setLabel] = useState<string>('');
  const [startDateError, setStartDateError] = useState<string>('');
  const [endDateError, setEndDateError] = useState<string>('');
  const [labelError, setLabelError] = useState<string>('');
  const formRef = useRef<HTMLFormElement>(null);

  const validate = () => {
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
      setStartDateError('Start date must be before or on end date');
      isValid = false;
    } else {
      setEndDateError('');
      setStartDateError('');
    }

    return isValid;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (validate()) {
      onSubmit({ startDate, endDate, label });
    }
  };

  const handleBlur = (field: string) => {
    validate();
  };

  const focusFirstInvalidInput = () => {
    if (startDateError) {
      formRef.current?.querySelector('[aria-describedby="startDateError"]')?.focus();
    } else if (endDateError) {
      formRef.current?.querySelector('[aria-describedby="endDateError"]')?.focus();
    } else if (labelError) {
      formRef.current?.querySelector('[aria-describedby="labelError"]')?.focus();
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <div>
        <label htmlFor="startDate">Start date</label>
        <input
          type="date"
          id="startDate"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          onBlur={() => handleBlur('startDate')}
          aria-describedby={startDateError ? 'startDateError' : undefined}
        />
        {startDateError && <span id="startDateError">{startDateError}</span>}
      </div>
      <div>
        <label htmlFor="endDate">End date</label>
        <input
          type="date"
          id="endDate"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          onBlur={() => handleBlur('endDate')}
          aria-describedby={endDateError ? 'endDateError' : undefined}
        />
        {endDateError && <span id="endDateError">{endDateError}</span>}
      </div>
      <div>
        <label htmlFor="label">Label</label>
        <input
          type="text"
          id="label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={() => handleBlur('label')}
          aria-describedby={labelError ? 'labelError' : undefined}
        />
        {labelError && <span id="labelError">{labelError}</span>}
      </div>
      <button type="submit">Submit</button>
    </form>
  );
};

export { DateRangeForm };
