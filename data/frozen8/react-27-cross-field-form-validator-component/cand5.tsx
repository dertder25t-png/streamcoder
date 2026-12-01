import React, { useState } from 'react';

interface DateRangeFormProps {
  onSubmit: (data: { startDate: string; endDate: string; label: string }) => void;
}

const DateRangeForm: React.FC<DateRangeFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    label: ''
  });
  const [errors, setErrors] = useState<{
    startDate?: string;
    endDate?: string;
    label?: string;
  }>({});

  const validateField = (field: keyof typeof formData, value: string) => {
    let newErrors = { ...errors };
    if (!value) {
      newErrors[field] = `${field.charAt(0).toUpperCase() + field.slice(1)} is required.`;
    } else {
      newErrors[field] = undefined;
    }
    setErrors(newErrors);
  };

  const validateCrossFields = () => {
    if (formData.startDate && formData.endDate && new Date(formData.startDate) > new Date(formData.endDate)) {
      setErrors(prevErrors => ({
        ...prevErrors,
        endDate: 'End date must be on or after Start date.'
      }));
    } else {
      setErrors(prevErrors => ({
        ...prevErrors,
        endDate: undefined
      }));
    }
  };

  const handleBlur = (field: keyof typeof formData) => {
    validateField(field, formData[field]);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    validateField('startDate', formData.startDate);
    validateField('endDate', formData.endDate);
    validateField('label', formData.label);
    validateCrossFields();

    const invalidFields = Object.keys(errors).filter(key => errors[key]);
    if (invalidFields.length === 0) {
      onSubmit(formData);
    } else {
      const firstInvalidField = invalidFields[0];
      (document.getElementById(`${firstInvalidField}-error`) as HTMLElement)?.focus();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
    handleBlur(name);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="start-date">Start date</label>
        <input
          type="date"
          id="start-date"
          name="startDate"
          value={formData.startDate}
          onChange={handleChange}
          onBlur={() => handleBlur('startDate')}
          aria-describedby={errors.startDate ? 'start-date-error' : undefined}
        />
        {errors.startDate && <div id="start-date-error" role="alert">{errors.startDate}</div>}
      </div>
      <div>
        <label htmlFor="end-date">End date</label>
        <input
          type="date"
          id="end-date"
          name="endDate"
          value={formData.endDate}
          onChange={handleChange}
          onBlur={() => handleBlur('endDate')}
          aria-describedby={errors.endDate ? 'end-date-error' : undefined}
        />
        {errors.endDate && <div id="end-date-error" role="alert">{errors.endDate}</div>}
      </div>
      <div>
        <label htmlFor="label">Label</label>
        <input
          type="text"
          id="label"
          name="label"
          value={formData.label}
          onChange={handleChange}
          onBlur={() => handleBlur('label')}
          aria-describedby={errors.label ? 'label-error' : undefined}
        />
        {errors.label && <div id="label-error" role="alert">{errors.label}</div>}
      </div>
      <button type="submit">Submit</button>
    </form>
  );
};

export { DateRangeForm };
