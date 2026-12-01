import React, { useState } from 'react';

interface TemperaturePairProps {
  initialCelsius?: number;
  initialFahrenheit?: number;
}

const TemperaturePair: React.FC<TemperaturePairProps> = ({ initialCelsius = 0, initialFahrenheit = 0 }) => {
  const [celsius, setCelsius] = useState<string>(initialCelsius.toString());
  const [fahrenheit, setFahrenheit] = useState<string>(initialFahrenheit.toString());

  const handleCelsiusChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    if (value === '' || value === '-') {
      setCelsius(value);
      setFahrenheit(value);
    } else {
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        const f = (numValue * 9 / 5) + 32;
        setCelsius(value);
        setFahrenheit(f.toFixed(2));
      } else {
        setCelsius(value);
        setFahrenheit('');
      }
    }
  };

  const handleFahrenheitChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    if (value === '' || value === '-') {
      setFahrenheit(value);
      setCelsius(value);
    } else {
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        const c = (numValue - 32) * 5 / 9;
        setFahrenheit(value);
        setCelsius(c.toFixed(2));
      } else {
        setFahrenheit(value);
        setCelsius('');
      }
    }
  };

  return (
    <div>
      <input
        type="text"
        value={celsius}
        onChange={handleCelsiusChange}
        placeholder="Celsius"
      />
      <input
        type="text"
        value={fahrenheit}
        onChange={handleFahrenheitChange}
        placeholder="Fahrenheit"
      />
    </div>
  );
};

export { TemperaturePair };
