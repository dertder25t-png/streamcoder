import React, { useState, useEffect, useRef } from 'react';

type TemperaturePairProps = {
  initialCelsius?: number;
  initialFahrenheit?: number;
};

const TemperaturePair: React.FC<TemperaturePairProps> = ({ initialCelsius = 0, initialFahrenheit = 0 }) => {
  const [celsius, setCelsius] = useState(initialCelsius.toString());
  const [fahrenheit, setFahrenheit] = useState(initialFahrenheit.toString());
  const celsiusRef = useRef<HTMLInputElement>(null);
  const fahrenheitRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const updateCelsius = (f: string) => {
      const num = parseFloat(f);
      if (isNaN(num)) {
        setCelsius(f);
      } else {
        const c = ((num - 32) * 5) / 9;
        setCelsius(c.toFixed(2));
      }
    };

    const updateFahrenheit = (c: string) => {
      const num = parseFloat(c);
      if (isNaN(num)) {
        setFahrenheit(c);
      } else {
        const f = (num * 9) / 5 + 32;
        setFahrenheit(f.toFixed(2));
      }
    };

    if (celsiusRef.current && fahrenheitRef.current) {
      celsiusRef.current.value = celsius;
      fahrenheitRef.current.value = fahrenheit;
      updateCelsius(fahrenheit);
      updateFahrenheit(celsius);
    }
  }, [celsius, fahrenheit]);

  const handleCelsiusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCelsius(value);
    if (fahrenheitRef.current) {
      fahrenheitRef.current.value = value !== "" ? "" : fahrenheitRef.current.value;
    }
  };

  const handleFahrenheitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFahrenheit(value);
    if (celsiusRef.current) {
      celsiusRef.current.value = value !== "" ? "" : celsiusRef.current.value;
    }
  };

  return (
    <div>
      <label>
        Celsius:
        <input
          type="text"
          value={celsius}
          onChange={handleCelsiusChange}
          ref={celsiusRef}
        />
      </label>
      <label>
        Fahrenheit:
        <input
          type="text"
          value={fahrenheit}
          onChange={handleFahrenheitChange}
          ref={fahrenheitRef}
        />
      </label>
    </div>
  );
};

export { TemperaturePair };
