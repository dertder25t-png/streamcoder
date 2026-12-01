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
      newErrors.startDate = 'Start date must be before or equal to End date';
      newErrors.endDate = 'End date must be after or equal to Start date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(startDate, endDate, label);
    } else {
      const firstInvalidRef = Object.keys(errors).findKey((key) => !!errors[key]);
      const refs = { startDate: startDateRef, endDate: endDateRef, label: labelRef } as { [key: string]: React.RefObject<HTMLInputElement> };
      refs[firstInvalidRef]?.current?.focus();
    }
  };

  const handleBlur = (e: React.FocusEvent) => {
    const value = e.target.value;
    const name = e.target.name;
    if (name === 'startDate' && endDate && new Date(value) > new Date(endDate)) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        startDate: 'Start date must be before or equal to End date',
        endDate: 'End date must be after or equal to Start date',
      }));
    } else {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [name]: value ? undefined : 'This field is required',
      }));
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
          aria-describedby={errors.startDate ? 'startDateError' : undefined}
        />
        {errors.startDate && <div id="startDateError" role="alert">{errors.startDate}</div>}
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
          aria-describedby={errors.endDate ? 'endDateError' : undefined}
        />
        {errors.endDate && <div id="endDateError" role="alert">{errors.endDate}</div>}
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
          aria-describedby={errors.label ? 'labelError' : undefined}
        />
        {errors.label && <div id="labelError" role="alert">{errors.label}</div>}
      </div>
      <button type="submit" name="submit">Submit</button>
    </form>
  );
};

export { DateRangeForm };
