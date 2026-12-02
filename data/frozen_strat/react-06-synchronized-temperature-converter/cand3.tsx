import React, { useState, useEffect } from 'react';

type TemperatureInputProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
};

const TemperatureInput: React.FC<TemperatureInputProps> = ({ label, value, onChange }) => {
  const [rawValue, setRawValue] = useState<string>(value.toString());

  useEffect(() => {
    setRawValue(value.toString());
  }, [value]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setRawValue(raw);
    if (raw === '' || raw === '-') {
      onChange(Number.NaN);
    } else {
      const num = parseFloat(raw);
      if (!isNaN(num)) {
        onChange(num);
      }
    }
  };

  return (
    <div>
      <label>{label}: </label>
      <input
        type="text"
        value={rawValue}
        onChange={handleChange}
        onKeyDown={(e) => {
          if (e.key === '-' && rawValue.startsWith('-')) {
            e.preventDefault();
          }
        }}
      />
    </div>
  );
};

type TemperaturePairProps = {
  celsius: number;
  fahrenheit: number;
  onChange: (celsius: number, fahrenheit: number) => void;
};

export const TemperaturePair: React.FC<TemperaturePairProps> = ({ celsius, fahrenheit, onChange }) => {
  const [celsiusValue, setCelsiusValue] = useState(celsius);
  const [fahrenheitValue, setFahrenheitValue] = useState(fahrenheit);

  useEffect(() => {
    setCelsiusValue(celsius);
  }, [celsius]);

  useEffect(() => {
    setFahrenheitValue(fahrenheit);
  }, [fahrenheit]);

  const handleCelsiusChange = (value: number) => {
    const f = value * (9 / 5) + 32;
    onChange(value, Math.round(f * 100) / 100);
  };

  const handleFahrenheitChange = (value: number) => {
    const c = (value - 32) * (5 / 9);
    onChange(Math.round(c * 100) / 100, value);
  };

  return (
    <div>
      <TemperatureInput
        label="Celsius"
        value={celsiusValue}
        onChange={handleCelsiusChange}
      />
      <TemperatureInput
        label="Fahrenheit"
        value={fahrenheitValue}
        onChange={handleFahrenheitChange}
      />
    </div>
  );
};
