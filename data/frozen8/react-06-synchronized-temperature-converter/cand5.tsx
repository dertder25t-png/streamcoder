import React, { useState } from 'react';

interface TemperaturePairProps {
  celsius: number;
  onCelsiusChange: (value: number) => void;
  fahrenheit: number;
  onFahrenheitChange: (value: number) => void;
}

const TemperaturePair: React.FC<TemperaturePairProps> = ({ celsius, onCelsiusChange, fahrenheit, onFahrenheitChange }) => {
  const [inputCelsius, setInputCelsius] = useState(celsius.toString());
  const [inputFahrenheit, setInputFahrenheit] = useState(fahrenheit.toString());

  const handleCelsiusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputCelsius(value);

    if (value === '' || value === '-') {
      onFahrenheitChange(NaN);
    } else {
      const numericValue = parseFloat(value);
      onFahrenheitChange((numericValue * 9 / 5) + 32);
    }
  };

  const handleFahrenheitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputFahrenheit(value);

    if (value === '' || value === '-') {
      onCelsiusChange(NaN);
    } else {
      const numericValue = parseFloat(value);
      onCelsiusChange((numericValue - 32) * 5 / 9);
    }
  };

  return (
    <div>
      <input
        type="text"
        value={inputCelsius}
        onChange={handleCelsiusChange}
        style={{ marginRight: '10px' }}
      />
      <label>Celsius</label>
      <input
        type="text"
        value={inputFahrenheit}
        onChange={handleFahrenheitChange}
      />
      <label>Fahrenheit</label>
    </div>
  );
};

export { TemperaturePair };
