import React, { useState, useCallback } from 'react';

const PasswordPolicyMeter: React.FC<{ onValidChange: (isValid: boolean) => void }> = ({ onValidChange }) => {
  const [password, setPassword] = useState('');
  const [rules, setRules] = useState({
    length: { passed: false },
    uppercase: { passed: false },
    digit: { passed: false },
    symbol: { passed: false },
  });

  const updatePassword = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const newPass = event.target.value;
    setPassword(newPass);

    const newRules = {
      length: { passed: newPass.length >= 10 },
      uppercase: { passed: /[A-Z]/.test(newPass) },
      digit: { passed: /\d/.test(newPass) },
      symbol: { passed: /[^\w\s]/.test(newPass) },
    };

    setRules(newRules);

    const isValid = Object.values(newRules).every(rule => rule.passed);
    if (isValid !== onValidChange(prevValid => {
      if (prevValid !== isValid) {
        onValidChange(isValid);
        return isValid;
      }
      return prevValid;
    })) {
      onValidChange(isValid);
    }
  }, [onValidChange]);

  return (
    <div>
      <input
        type="password"
        value={password}
        onChange={updatePassword}
        placeholder="Enter your password"
      />
      <ul>
        <li data-passed={rules.length.passed ? 'true' : 'false'}>
          At least 10 characters
        </li>
        <li data-passed={rules.uppercase.passed ? 'true' : 'false'}>
          An uppercase letter
        </li>
        <li data-passed={rules.digit.passed ? 'true' : 'false'}>
          A digit
        </li>
        <li data-passed={rules.symbol.passed ? 'true' : 'false'}>
          A symbol
        </li>
      </ul>
    </div>
  );
};

export { PasswordPolicyMeter };
