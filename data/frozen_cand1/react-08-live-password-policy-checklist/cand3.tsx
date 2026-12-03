import React, { useState, useEffect } from 'react';

interface PasswordPolicyMeterProps {
  onValidChange: (isValid: boolean) => void;
}

const PasswordPolicyMeter: React.FC<PasswordPolicyMeterProps> = ({ onValidChange }) => {
  const [password, setPassword] = useState('');
  const [rules, setRules] = useState({
    'at least 10 characters': false,
    'an uppercase letter': false,
    'a digit': false,
    'a symbol': false,
  });

  useEffect(() => {
    const isValid = Object.values(rules).every(Boolean);
    onValidChange(isValid);
  }, [rules, onValidChange]);

  const updateRules = (newRules: { [key: string]: boolean }) => {
    setRules((prevRules) => ({
      ...prevRules,
      ...newRules,
    }));
  };

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target;
    setPassword(value);

    const newRules: { [key: string]: boolean } = {
      'at least 10 characters': value.length >= 10,
      'an uppercase letter': /[A-Z]/.test(value),
      'a digit': /\d/.test(value),
      'a symbol': /[!@#$%^&*(),.?":{}|<>]/.test(value),
    };

    updateRules(newRules);
  };

  return (
    <div>
      <input
        type="password"
        value={password}
        onChange={handlePasswordChange}
      />
      <ul>
        {Object.entries(rules).map(([rule, passed]) => (
          <li key={rule} data-passed={passed ? 'true' : 'false'}>
            {rule}
          </li>
        ))}
      </ul>
    </div>
  );
};

export { PasswordPolicyMeter };
