import React, { useState, useRef } from 'react';

interface TemperaturePairProps {
  celsius: number;
  onCelsiusChange: (value: number) => void;
  fahrenheit: number;
  onFahrenheitChange: (value: number) => void;
}

const TemperaturePair: React.FC<TemperaturePairProps> = ({
  celsius,
  onCelsiusChange,
  fahrenheit,
  onFahrenheitChange,
}) => {
  const [activeField, setActiveField] = useState<'celsius' | 'fahrenheit' | null>(null);
  const [celsiusInput, setCelsiusInput] = useState<string>(celsius.toString());
  const [fahrenheitInput, setFahrenheitInput] = useState<string>(fahrenheit.toString());
  const [celsiusRef, setCelsiusRef] = useRef<HTMLInputElement>(null);
  const [fahrenheitRef, setFahrenheitRef] = useRef<HTMLInputElement>(null);

  const handleCelsiusChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setCelsiusInput(value);
    if (value === '' || value === '-') {
      setFahrenheitInput(value);
      onFahrenheitChange(Number(value));
    } else {
      const numericValue = parseFloat(value);
      if (!isNaN(numericValue)) {
        const fahrenheitValue = (numericValue * 9) / 5 + 32;
        setFahrenheitInput(fahrenheitValue.toFixed(2));
        onFahrenheitChange(fahrenheitValue);
      }
    }
  };

  const handleFahrenheitChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setFahrenheitInput(value);
    if (value === '' || value === '-') {
      setCelsiusInput(value);
      onCelsiusChange(Number(value));
    } else {
      const numericValue = parseFloat(value);
      if (!isNaN(numericValue)) {
        const celsiusValue = ((numericValue - 32) * 5) / 9;
        setCelsiusInput(celsiusValue.toFixed(2));
        onCelsiusChange(celsiusValue);
      }
    }
  };

  const handleFocus = (field: 'celsius' | 'fahrenheit') => {
    setActiveField(field);
    if (field === 'celsius') {
      setFahrenheitInput(celsiusInput);
      onFahrenheitChange(Number(celsiusInput));
    } else {
      setCelsiusInput(fahrenheitInput);
      onCelsiusChange(Number(fahrenheitInput));
    }
  };

  const handleBlur = () => {
    setActiveField(null);
  };

  return (
    <div>
      <label>
        Celsius:
        <input
          type="text"
          value={celsiusInput}
          onChange={handleCelsiusChange}
          onFocus={() => handleFocus('celsius')}
          onBlur={handleBlur}
          ref={celsiusRef}
          readOnly={activeField === 'fahrenheit'}
        />
      </label>
      <label>
        Fahrenheit:
        <input
          type="text"
          value={fahrenheitInput}
          onChange={handleFahrenheitChange}
          onFocus={() => handleFocus('fahrenheit')}
          onBlur={handleBlur}
          ref={fahrenheitRef}
          readOnly={activeField === 'celsius'}
        />
      </label>
    </div>
  );
};

export { TemperaturePair };
