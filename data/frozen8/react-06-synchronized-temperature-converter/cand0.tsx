import React, { useState, useEffect } from 'react';

interface TemperaturePairProps {
  celsius: number;
  fahrenheit: number;
  onChange: (celsius: number, fahrenheit: number) => void;
}

const TemperaturePair: React.FC<TemperaturePairProps> = ({ celsius, fahrenheit, onChange }) => {
  const [celsiusInput, setCelsiusInput] = useState<string>(celsius.toString());
  const [fahrenheitInput, setFahrenheitInput] = useState<string>(fahrenheit.toString());

  useEffect(() => {
    if (celsiusInput !== celsius.toString()) {
      setCelsiusInput(celsius.toString());
    }
  }, [celsius]);

  useEffect(() => {
    if (fahrenheitInput !== fahrenheit.toString()) {
      setFahrenheitInput(fahrenheit.toString());
    }
  }, [fahrenheit]);

  const handleCelsiusChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setCelsiusInput(value);
    if (value === '' || value === '-') {
      onChange(Number(value), fahrenheit);
    } else {
      const parsed = parseFloat(value);
      if (!isNaN(parsed)) {
        const newFahrenheit = (parsed * 9 / 5) + 32;
        onChange(parsed, Math.round(newFahrenheit * 100) / 100);
      }
    }
  };

  const handleFahrenheitChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setFahrenheitInput(value);
    if (value === '' || value === '-') {
      onChange(celsius, Number(value));
    } else {
      const parsed = parseFloat(value);
      if (!isNaN(parsed)) {
        const newCelsius = (parsed - 32) * 5 / 9;
        onChange(Math.round(newCelsius * 100) / 100, parsed);
      }
    }
  };

  return (
    <div>
      <label>
        Celsius:
        <input
          type="text"
          value={celsiusInput}
          onChange={handleCelsiusChange}
          placeholder="Celsius"
        />
      </label>
      <label>
        Fahrenheit:
        <input
          type="text"
          value={fahrenheitInput}
          onChange={handleFahrenheitChange}
          placeholder="Fahrenheit"
        />
      </label>
    </div>
  );
};

export { TemperaturePair };
