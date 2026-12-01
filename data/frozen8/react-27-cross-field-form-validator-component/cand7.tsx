import React, { useState, useRef } from 'react';

interface DateRangeFormProps {
  onSubmit: (values: { startDate: string; endDate: string; label: string }) => void;
}

const DateRangeForm: React.FC<DateRangeFormProps> = ({ onSubmit }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [label, setLabel] = useState('');
  const [errors, setErrors] = useState<{ startDate?: string; endDate?: string; label?: string }>({});
  const formRef = useRef<HTMLFormElement>(null);
  const startDateInputRef = useRef<HTMLInputElement>(null);
  const endDateInputRef = useRef<HTMLInputElement>(null);
  const labelInputRef = useRef<HTMLInputElement>(null);

  const validateDate = (date: string, ref: React.RefObject<HTMLInputElement>) => {
    if (date === '') {
      setErrors((prev) => ({ ...prev, [ref.current?.name]: 'Date is required' }));
    } else {
      setErrors((prev) => ({ ...prev, [ref.current?.name]: undefined }));
    }
  };

  const validateCrossField = () => {
    if (endDate && startDate && new Date(endDate) < new Date(startDate)) {
      setErrors((prev) => ({ ...prev, endDate: 'End date must be on or after Start date' }));
    } else {
      setErrors((prev) => ({ ...prev, endDate: undefined }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    validateDate(value, e.target);
    if (name === 'startDate') {
      validateCrossField();
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const isInvalid = Object.values(errors).some(Boolean);
    if (!isInvalid) {
      onSubmit({ startDate, endDate, label });
      formRef.current?.reset();
    } else {
      const firstInvalidInput = Object.keys(errors).find((key) => errors[key]);
      if (firstInvalidInput) {
        (formRef.current?.querySelector(`input[name="${firstInvalidInput}"]`) as HTMLInputElement)?.focus();
      }
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <label>
        Start date
        <input
          type="date"
          name="startDate"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          onBlur={handleBlur}
          ref={startDateInputRef}
          aria-describedby="startDateError"
        />
        {errors.startDate && <div id="startDateError">{errors.startDate}</div>}
      </label>
      <label>
        End date
        <input
          type="date"
          name="endDate"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          onBlur={handleBlur}
          ref={endDateInputRef}
          aria-describedby="endDateError"
        />
        {errors.endDate && <div id="endDateError">{errors.endDate}</div>}
      </label>
      <label>
        Label
        <input
          type="text"
          name="label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={handleBlur}
          ref={labelInputRef}
          aria-describedby="labelError"
        />
        {errors.label && <div id="labelError">{errors.label}</div>}
      </label>
      <button type="submit" name="submit">
        Submit
      </button>
    </form>
  );
};

export { DateRangeForm };
