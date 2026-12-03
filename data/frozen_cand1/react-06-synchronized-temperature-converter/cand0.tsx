import React, { useState, useEffect } from 'react';

// Tricky edge cases:
// - Clearing a field should clear the opposite field, not display "NaN".
// - Typing an incomplete negative sign "-" or clearing a field should preserve the active field's raw text.
// - Reformatting the currently edited field while typing should be avoided (e.g., typing "20." should keep the trailing decimal point).

interface TemperaturePairProps {
  celsius: number;
  fahrenheit: number;
  onChange: (celsius: number, fahrenheit: number) => void;
}

const TemperaturePair: React.FC<TemperaturePairProps> = ({ celsius, fahrenheit, onChange }) => {
  const [celsiusInput, setCelsiusInput] = useState<string>(celsius.toString());
  const [fahrenheitInput, setFahrenheitInput] = useState<string>(fahrenheit.toString());

  useEffect(() => {
    setCelsiusInput(celsius.toString());
    setFahrenheitInput(fahrenheit.toString());
  }, [celsius, fahrenheit]);

  const handleCelsiusChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setCelsiusInput(value);
    if (value === '' || value === '-') {
      onChange(value === '' ? 0 : -Infinity, fahrenheit);
    } else {
      const parsedValue = parseFloat(value);
      if (!isNaN(parsedValue)) {
        const newFahrenheit = (parsedValue * 9 / 5) + 32;
        onChange(parsedValue, Math.round(newFahrenheit * 100) / 100);
      }
    }
  };

  const handleFahrenheitChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setFahrenheitInput(value);
    if (value === '' || value === '-') {
      onChange(celsius, value === '' ? 0 : -Infinity);
    } else {
      const parsedValue = parseFloat(value);
      if (!isNaN(parsedValue)) {
        const newCelsius = (parsedValue - 32) * 5 / 9;
        onChange(Math.round(newCelsius * 100) / 100, parsedValue);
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
          onBlur={() => setCelsiusInput(celsius.toString())}
        />
      </label>
      <label>
        Fahrenheit:
        <input
          type="text"
          value={fahrenheitInput}
          onChange={handleFahrenheitChange}
          onBlur={() => setFahrenheitInput(fahrenheit.toString())}
        />
      </label>
    </div>
  );
};

export { TemperaturePair };
