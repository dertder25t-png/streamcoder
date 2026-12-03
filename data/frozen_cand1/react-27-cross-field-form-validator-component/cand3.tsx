import React, { useState, useRef, useEffect } from 'react';

interface DateRangeFormProps {
  onSubmit: (startDate: string, endDate: string, label: string) => void;
}

const DateRangeForm: React.FC<DateRangeFormProps> = ({ onSubmit }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [label, setLabel] = useState('');
  const [errors, setErrors] = useState<{ startDate?: string; endDate?: string; label?: string }>({});
  const formRef = useRef<HTMLFormElement>(null);

  const validateStartDate = (value: string) => {
    if (!value) {
      return 'Start date is required';
    }
  };

  const validateEndDate = (value: string) => {
    if (!value) {
      return 'End date is required';
    }
    if (value < startDate) {
      return 'End date must be later than or equal to Start date';
    }
  };

  const validateLabel = (value: string) => {
    if (!value) {
      return 'Label is required';
    }
  };

  const validateForm = () => {
    let newErrors: { startDate?: string; endDate?: string; label?: string } = {};

    if (startDate) {
      newErrors.startDate = validateStartDate(startDate);
    }
    if (endDate) {
      newErrors.endDate = validateEndDate(endDate);
    }
    if (label) {
      newErrors.label = validateLabel(label);
    }

    setErrors(newErrors);
    return Object.values(newErrors).every((error) => !error);
  };

  const handleBlur = (field: string) => {
    validateForm();
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (validateForm()) {
      onSubmit(startDate, endDate, label);
    } else {
      // Move focus to the first invalid input
      const firstInvalidInput = formRef.current?.querySelector('[aria-invalid="true"]');
      firstInvalidInput?.focus();
    }
  };

  useEffect(() => {
    if (endDate && startDate) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        endDate: validateEndDate(endDate) || prevErrors.endDate,
      }));
    }
  }, [startDate, endDate]);

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <div>
        <label htmlFor="startDate">Start date:</label>
        <input
          type="date"
          id="startDate"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          onBlur={() => handleBlur('startDate')}
          aria-invalid={errors.startDate ? 'true' : 'false'}
          aria-describedby={errors.startDate ? 'startDateError' : ''}
        />
        {errors.startDate && <span id="startDateError" role="alert">{errors.startDate}</span>}
      </div>
      <div>
        <label htmlFor="endDate">End date:</label>
        <input
          type="date"
          id="endDate"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          onBlur={() => handleBlur('endDate')}
          aria-invalid={errors.endDate ? 'true' : 'false'}
          aria-describedby={errors.endDate ? 'endDateError' : ''}
        />
        {errors.endDate && <span id="endDateError" role="alert">{errors.endDate}</span>}
      </div>
      <div>
        <label htmlFor="label">Label:</label>
        <input
          type="text"
          id="label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={() => handleBlur('label')}
          aria-invalid={errors.label ? 'true' : 'false'}
          aria-describedby={errors.label ? 'labelError' : ''}
        />
        {errors.label && <span id="labelError" role="alert">{errors.label}</span>}
      </div>
      <button type="submit">Submit</button>
    </form>
  );
};

export { DateRangeForm };
