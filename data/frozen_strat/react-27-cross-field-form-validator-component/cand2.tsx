import React, { useState, useRef } from 'react';

interface DateRangeFormProps {
  onSubmit: (startDate: string, endDate: string, label: string) => void;
}

const DateRangeForm: React.FC<DateRangeFormProps> = ({ onSubmit }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [label, setLabel] = useState('');
  const [errors, setErrors] = useState<{ startDate?: string; endDate?: string; label?: string }>({});

  const startDateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);
  const labelRef = useRef<HTMLInputElement>(null);

  const validate = () => {
    const newErrors: { startDate?: string; endDate?: string; label?: string } = {};

    if (!startDate) newErrors.startDate = 'Start date is required';
    if (!endDate) newErrors.endDate = 'End date is required';
    if (!label) newErrors.label = 'Label is required';

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      newErrors.startDate = 'Start date must be before End date';
      newErrors.endDate = 'End date must be after Start date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (validate()) {
      onSubmit(startDate, endDate, label);
    }
  };

  const handleBlur = (field: 'startDate' | 'endDate' | 'label') => {
    if (field === 'endDate' && startDate && new Date(startDate) > new Date(endDate)) {
      setEndDate('');
    }
    validate();
  };

  const focusFirstInvalid = () => {
    if (errors.startDate) startDateRef.current?.focus();
    else if (errors.endDate) endDateRef.current?.focus();
    else if (errors.label) labelRef.current?.focus();
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Start date
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          onBlur={() => handleBlur('startDate')}
          ref={startDateRef}
          aria-describedby={errors.startDate ? 'startDateError' : undefined}
          required
        />
        {errors.startDate && <div id="startDateError">{errors.startDate}</div>}
      </label>
      <label>
        End date
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          onBlur={() => handleBlur('endDate')}
          ref={endDateRef}
          aria-describedby={errors.endDate ? 'endDateError' : undefined}
          required
        />
        {errors.endDate && <div id="endDateError">{errors.endDate}</div>}
      </label>
      <label>
        Label
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={() => handleBlur('label')}
          ref={labelRef}
          aria-describedby={errors.label ? 'labelError' : undefined}
          required
        />
        {errors.label && <div id="labelError">{errors.label}</div>}
      </label>
      <button type="submit" name="Submit">
        Submit
      </button>
    </form>
  );
};

export { DateRangeForm };
