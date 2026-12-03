import React, { useState, useRef } from 'react';

// Tricky edge cases:
// - What if startDate is changed to a date after endDate?
// - What if endDate is changed to a date before startDate?
// - What if both startDate and endDate are cleared and then filled in reverse order?

interface DateRangeFormProps {
  onSubmit: (formData: { startDate: string; endDate: string; label: string }) => void;
}

const DateRangeForm: React.FC<DateRangeFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState<{ startDate: string; endDate: string; label: string }>({
    startDate: '',
    endDate: '',
    label: '',
  });
  const [errors, setErrors] = useState<{ startDate: string; endDate: string; label: string }>({
    startDate: '',
    endDate: '',
    label: '',
  });
  const startDateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);
  const labelRef = useRef<HTMLInputElement>(null);

  const validate = () => {
    let isValid = true;
    const newErrors: { startDate: string; endDate: string; label: string } = {
      startDate: '',
      endDate: '',
      label: '',
    };

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
      isValid = false;
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
      isValid = false;
    }

    if (!formData.label) {
      newErrors.label = 'Label is required';
      isValid = false;
    }

    if (newErrors.startDate) {
      endDateRef.current?.blur();
    }

    if (formData.startDate && formData.endDate && new Date(formData.startDate) > new Date(formData.endDate)) {
      newErrors.startDate = 'Start date must be before End date';
      newErrors.endDate = 'End date must be after Start date';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (validate()) {
      onSubmit(formData);
    } else {
      if (startDateRef.current && startDateRef.current.validity.valid) {
        startDateRef.current.focus();
      } else if (endDateRef.current && endDateRef.current.validity.valid) {
        endDateRef.current.focus();
      } else if (labelRef.current && labelRef.current.validity.valid) {
        labelRef.current.focus();
      }
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    if (event.target.name === 'startDate') {
      if (endDateRef.current && new Date(event.target.value) > new Date(endDateRef.current.value)) {
        setErrors(prevErrors => ({
          ...prevErrors,
          startDate: 'Start date must be before End date',
        }));
      } else {
        setErrors(prevErrors => ({
          ...prevErrors,
          startDate: '',
        }));
      }
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData(prevFormData => ({
      ...prevFormData,
      [name]: value,
    }));
    if (name === 'startDate' || name === 'endDate') {
      validate();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="startDate">Start date</label>
      <input
        type="date"
        id="startDate"
        name="startDate"
        value={formData.startDate}
        onChange={handleChange}
        onBlur={handleBlur}
        ref={startDateRef}
        aria-describedby={errors.startDate ? 'startDateError' : ''}
      />
      {errors.startDate && <p id="startDateError" role="alert">{errors.startDate}</p>}

      <label htmlFor="endDate">End date</label>
      <input
        type="date"
        id="endDate"
        name="endDate"
        value={formData.endDate}
        onChange={handleChange}
        onBlur={handleBlur}
        ref={endDateRef}
        aria-describedby={errors.endDate ? 'endDateError' : ''}
      />
      {errors.endDate && <p id="endDateError" role="alert">{errors.endDate}</p>}

      <label htmlFor="label">Label</label>
      <input
        id="label"
        name="label"
        value={formData.label}
        onChange={handleChange}
        onBlur={handleBlur}
        ref={labelRef}
        aria-describedby={errors.label ? 'labelError' : ''}
      />
      {errors.label && <p id="labelError" role="alert">{errors.label}</p>}

      <button type="submit">Submit</button>
    </form>
  );
};

export { DateRangeForm };
