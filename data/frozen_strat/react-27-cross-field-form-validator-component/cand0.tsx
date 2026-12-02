import React, { useState, useRef, useEffect } from 'react';

interface DateRangeFormProps {
  onSubmit: (values: { startDate: string; endDate: string; label: string }) => void;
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
    if (endDate && startDate && new Date(endDate) < new Date(startDate)) {
      setEndDateError('End date must be on or after start date');
    } else {
      setEndDateError('');
    }
  }, [startDate, endDate]);

  const validateField = (field: 'startDate' | 'endDate' | 'label') => {
    if (field === 'startDate' && !startDate) {
      setStartDateError('Start date is required');
    } else if (field === 'startDate') {
      setStartDateError('');
    }

    if (field === 'endDate' && !endDate) {
      setEndDateError('End date is required');
    } else if (field === 'endDate') {
      setEndDateError('');
    }

    if (field === 'label' && !label) {
      setLabelError('Label is required');
    } else if (field === 'label') {
      setLabelError('');
    }
  };

  const handleBlur = (field: 'startDate' | 'endDate' | 'label') => {
    validateField(field);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    validateField('startDate');
    validateField('endDate');
    validateField('label');

    if (!startDateError && !endDateError && !labelError) {
      onSubmit({ startDate, endDate, label });
    } else {
      const firstInvalidInput = startDateError ? startDateRef : endDateError ? endDateRef : labelRef;
      if (firstInvalidInput.current) {
        firstInvalidInput.current.focus();
      }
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
          onChange={(e) => setStartDate(e.target.value)}
          onBlur={() => handleBlur('startDate')}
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
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          onBlur={() => handleBlur('endDate')}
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
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={() => handleBlur('label')}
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
