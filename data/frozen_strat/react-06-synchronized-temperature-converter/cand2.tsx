import React, { useState, useEffect } from 'react';

interface TemperaturePairProps {
  celsius: number;
  onCelsiusChange: (celsius: number) => void;
  fahrenheit: number;
  onFahrenheitChange: (fahrenheit: number) => void;
}

const TemperaturePair: React.FC<TemperaturePairProps> = ({
  celsius,
  onCelsiusChange,
  fahrenheit,
  onFahrenheitChange,
}) => {
  const [celsiusInput, setCelsiusInput] = useState(celsius.toString());
  const [fahrenheitInput, setFahrenheitInput] = useState(fahrenheit.toString());

  useEffect(() => {
    if (celsiusInput !== celsius.toString()) {
      setCelsiusInput(celsius.toString());
    }
  }, [celsius, celsiusInput]);

  useEffect(() => {
    if (fahrenheitInput !== fahrenheit.toString()) {
      setFahrenheitInput(fahrenheit.toString());
    }
  }, [fahrenheit, fahrenheitInput]);

  const handleCelsiusChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = event.target.value;
    setCelsiusInput(rawValue);
    if (rawValue === '' || rawValue === '-') {
      onFahrenheitChange(NaN);
    } else {
      try {
        const parsedValue = parseFloat(rawValue);
        const newFahrenheit = (parsedValue * 9) / 5 + 32;
        onFahrenheitChange(Math.round(newFahrenheit * 100) / 100);
      } catch (error) {
        if (error instanceof Error) {
          console.error(error.name, error.message);
        }
      }
    }
  };

  const handleFahrenheitChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = event.target.value;
    setFahrenheitInput(rawValue);
    if (rawValue === '' || rawValue === '-') {
      onCelsiusChange(NaN);
    } else {
      try {
        const parsedValue = parseFloat(rawValue);
        const newCelsius = (parsedValue - 32) * (5 / 9);
        onCelsiusChange(Math.round(newCelsius * 100) / 100);
      } catch (error) {
        if (error instanceof Error) {
          console.error(error.name, error.message);
        }
      }
    }
  };

  return (
    <div>
      <input
        type="text"
        value={celsiusInput}
        onChange={handleCelsiusChange}
        placeholder="Celsius"
      />
      <input
        type="text"
        value={fahrenheitInput}
        onChange={handleFahrenheitChange}
        placeholder="Fahrenheit"
      />
    </div>
  );
};

export { TemperaturePair };
