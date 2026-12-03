import React, { useState, useEffect } from 'react';

interface TemperaturePairProps {
  celsius: number;
  onCelsiusChange: (value: number) => void;
  fahrenheit: number;
  onFahrenheitChange: (value: number) => void;
}

const TemperaturePair: React.FC<TemperaturePairProps> = ({ celsius, onCelsiusChange, fahrenheit, onFahrenheitChange }) => {
  const [celsiusText, setCelsiusText] = useState<string>(celsius.toString());
  const [fahrenheitText, setFahrenheitText] = useState<string>(fahrenheit.toString());

  useEffect(() => {
    if (celsiusText !== celsius.toString()) {
      setCelsiusText(celsius.toString());
    } else if (fahrenheitText !== fahrenheit.toString()) {
      setFahrenheitText(fahrenheit.toString());
    }
  }, [celsius, fahrenheit, celsiusText, fahrenheitText]);

  const handleCelsiusChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value;
    setCelsiusText(text);
    if (text === '' || text === '-') {
      onFahrenheitChange(NaN);
    } else {
      const num = parseFloat(text);
      if (!isNaN(num)) {
        onFahrenheitChange((num * 9 / 5) + 32);
      } else {
        onFahrenheitChange(NaN);
      }
    }
  };

  const handleFahrenheitChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value;
    setFahrenheitText(text);
    if (text === '' || text === '-') {
      onCelsiusChange(NaN);
    } else {
      const num = parseFloat(text);
      if (!isNaN(num)) {
        onCelsiusChange((num - 32) * 5 / 9);
      } else {
        onCelsiusChange(NaN);
      }
    }
  };

  return (
    <div>
      <label>
        Celsius:
        <input
          type="text"
          value={celsiusText}
          onChange={handleCelsiusChange}
          pattern="[0-9]*"
        />
      </label>
      <label>
        Fahrenheit:
        <input
          type="text"
          value={fahrenheitText}
          onChange={handleFahrenheitChange}
          pattern="[0-9]*"
        />
      </label>
    </div>
  );
};

export { TemperaturePair };
