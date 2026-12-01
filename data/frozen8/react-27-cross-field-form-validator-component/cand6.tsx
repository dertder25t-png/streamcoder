import React, { useState, useEffect, useRef } from 'react';

interface DateRangeFormProps {
  onSubmit: (values: { startDate: string; endDate: string; label: string }) => void;
}

const DateRangeForm: React.FC<DateRangeFormProps> = ({ onSubmit }) => {
  const [values, setValues] = useState<{ startDate: string; endDate: string; label: string }>({
    startDate: '',
    endDate: '',
    label: '',
  });
  const [errors, setErrors] = useState<{ startDate?: string; endDate?: string; label?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const startDateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);
  const labelRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (values.startDate && values.endDate && new Date(values.startDate) > new Date(values.endDate)) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        endDate: 'End date must be on or after Start date',
      }));
    } else {
      setErrors((prevErrors) => ({
        ...prevErrors,
        endDate: undefined,
      }));
    }
  }, [values.startDate, values.endDate]);

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (value.trim() === '') {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [name]: `${name.charAt(0).toUpperCase() + name.slice(1)} is required`,
      }));
    } else {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [name]: undefined,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    if (Object.values(errors).some((error) => error)) {
      e.stopPropagation();
      e.preventDefault();
      setIsSubmitting(false);
      Object.keys(errors).forEach((key) => {
        const inputRef = key === 'startDate' ? startDateRef : key === 'endDate' ? endDateRef : labelRef;
        if (inputRef.current) {
          inputRef.current.focus();
        }
      });
    } else {
      onSubmit(values);
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="startDate">Start date</label>
        <input
          id="startDate"
          name="startDate"
          type="date"
          value={values.startDate}
          onChange={(e) => setValues({ ...values, startDate: e.target.value })}
          onBlur={handleBlur}
          aria-describedby={errors.startDate ? 'startDateError' : undefined}
        />
        {errors.startDate && <div id="startDateError">{errors.startDate}</div>}
      </div>
      <div>
        <label htmlFor="endDate">End date</label>
        <input
          id="endDate"
          name="endDate"
          type="date"
          value={values.endDate}
          onChange={(e) => setValues({ ...values, endDate: e.target.value })}
          onBlur={handleBlur}
          aria-describedby={errors.endDate ? 'endDateError' : undefined}
        />
        {errors.endDate && <div id="endDateError">{errors.endDate}</div>}
      </div>
      <div>
        <label htmlFor="label">Label</label>
        <input
          id="label"
          name="label"
          type="text"
          value={values.label}
          onChange={(e) => setValues({ ...values, label: e.target.value })}
          onBlur={handleBlur}
          aria-describedby={errors.label ? 'labelError' : undefined}
        />
        {errors.label && <div id="labelError">{errors.label}</div>}
      </div>
      <button type="submit" disabled={isSubmitting}>
        Submit
      </button>
    </form>
  );
};

export { DateRangeForm };
