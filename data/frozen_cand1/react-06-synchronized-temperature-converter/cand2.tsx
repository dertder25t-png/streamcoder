import React, { useState, useEffect, useRef } from 'react';

// Tricky edge cases:
// - Clearing a field should clear the opposite field rather than setting to NaN
// - Handling incomplete inputs like "-" or "" without clobbering the active field
// - Preserving the currently edited field's raw text while typing
// - Updating the other field based on the active field's value without reformatting

interface TemperaturePairProps {
  initialCelsius?: number;
  initialFahrenheit?: number;
  onCelsiusChange?: (value: number) => void;
  onFahrenheitChange?: (value: number) => void;
}

const TemperaturePair: React.FC<TemperaturePairProps> = ({
  initialCelsius = 0,
  initialFahrenheit = 0,
  onCelsiusChange,
  onFahrenheitChange,
}) => {
  const [celsius, setCelsius] = useState<string>(initialCelsius.toString());
  const [fahrenheit, setFahrenheit] = useState<string>(initialFahrenheit.toString());
  const [activeField, setActiveField] = useState<'celsius' | 'fahrenheit' | null>(null);

  const celsiusRef = useRef<HTMLInputElement>(null);
  const fahrenheitRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (activeField === 'celsius') {
      celsiusRef.current?.focus();
    } else if (activeField === 'fahrenheit') {
      fahrenheitRef.current?.focus();
    }
  }, [activeField]);

  useEffect(() => {
    if (celsius !== celsiusRef.current?.value) {
      setCelsius(celsiusRef.current?.value || '');
    }
  }, [celsiusRef.current?.value]);

  useEffect(() => {
    if (fahrenheit !== fahrenheitRef.current?.value) {
      setFahrenheit(fahrenheitRef.current?.value || '');
    }
  }, [fahrenheitRef.current?.value]);

  const handleCelsiusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '' || value === '-') {
      setFahrenheit(value);
      setActiveField('celsius');
    } else {
      setActiveField('celsius');
      setCelsius(value);
      const f = (parseFloat(value) * 9 / 5) + 32;
      setFahrenheit(f.toFixed(2));
      onCelsiusChange?.(parseFloat(value));
    }
  };

  const handleFahrenheitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '' || value === '-') {
      setCelsius(value);
      setActiveField('fahrenheit');
    } else {
      setActiveField('fahrenheit');
      setFahrenheit(value);
      const c = (parseFloat(value) - 32) * 5 / 9;
      setCelsius(c.toFixed(2));
      onFahrenheitChange?.(parseFloat(value));
    }
  };

  return (
    <div>
      <input
        type="text"
        value={celsius}
        onChange={handleCelsiusChange}
        ref={celsiusRef}
        placeholder="Celsius"
      />
      <input
        type="text"
        value={fahrenheit}
        onChange={handleFahrenheitChange}
        ref={fahrenheitRef}
        placeholder="Fahrenheit"
      />
    </div>
  );
};

export { TemperaturePair };
