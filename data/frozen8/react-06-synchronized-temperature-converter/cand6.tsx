import React, { useState, useRef } from 'react';

type TemperaturePairProps = {
  celsius: number;
  fahrenheit: number;
  onChangeCelsius: (value: number) => void;
  onChangeFahrenheit: (value: number) => void;
};

const TemperaturePair: React.FC<TemperaturePairProps> = ({
  celsius,
  fahrenheit,
  onChangeCelsius,
  onChangeFahrenheit,
}) => {
  const [inputCelsius, setInputCelsius] = useState(celsius.toString());
  const [inputFahrenheit, setInputFahrenheit] = useState(fahrenheit.toString());
  const isCelsiusActive = useRef(true);

  const handleCelsiusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputCelsius(value);
    if (value === '' || value === '-') {
      onChangeFahrenheit(NaN);
    } else {
      const numericValue = parseFloat(value);
      if (!isNaN(numericValue)) {
        const fahrenheitValue = (numericValue * 9/5) + 32;
        onChangeFahrenheit(Math.round(fahrenheitValue * 100) / 100);
      }
    }
  };

  const handleFahrenheitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputFahrenheit(value);
    if (value === '' || value === '-') {
      onChangeCelsius(NaN);
    } else {
      const numericValue = parseFloat(value);
      if (!isNaN(numericValue)) {
        const celsiusValue = (numericValue - 32) * 5/9;
        onChangeCelsius(Math.round(celsiusValue * 100) / 100);
      }
    }
  };

  const handleBlur = () => {
    if (inputCelsius === '' || inputCelsius === '-') {
      setInputCelsius(celsius.toString());
    } else if (inputFahrenheit === '' || inputFahrenheit === '-') {
      setInputFahrenheit(fahrenheit.toString());
    }
  };

  return (
    <div>
      <input
        type="text"
        value={inputCelsius}
        onChange={handleCelsiusChange}
        onBlur={isCelsiusActive.current ? handleBlur : () => {}}
        onFocus={() => (isCelsiusActive.current = true)}
        readOnly={isCelsiusActive.current ? false : true}
      />
      <input
        type="text"
        value={inputFahrenheit}
        onChange={handleFahrenheitChange}
        onBlur={isCelsiusActive.current ? () => {} : handleBlur}
        onFocus={() => (isCelsiusActive.current = false)}
        readOnly={!isCelsiusActive.current ? false : true}
      />
    </div>
  );
};

export { TemperaturePair };
