import React, { useState, useEffect } from 'react';

interface PasswordPolicyMeterProps {
  onValidChange: (isValid: boolean) => void;
}

const PasswordPolicyMeter: React.FC<PasswordPolicyMeterProps> = ({ onValidChange }) => {
  const [password, setPassword] = useState('');
  const [isAtLeast10Chars, setIsAtLeast10Chars] = useState(false);
  const [hasUppercase, setHasUppercase] = useState(false);
  const [hasDigit, setHasDigit] = useState(false);
  const [hasSymbol, setHasSymbol] = useState(false);
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    let mounted = true;
    const checkValidity = () => {
      const atLeast10Chars = password.length >= 10;
      const hasUppercase = /[A-Z]/.test(password);
      const hasDigit = /\d/.test(password);
      const hasSymbol = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
      const valid = atLeast10Chars && hasUppercase && hasDigit && hasSymbol;

      if (mounted) {
        setIsAtLeast10Chars(atLeast10Chars);
        setHasUppercase(hasUppercase);
        setHasDigit(hasDigit);
        setHasSymbol(hasSymbol);
        setIsValid(valid);
        onValidChange(valid);
      }
    };

    checkValidity();

    return () => {
      mounted = false;
    };
  }, [password, onValidChange]);

  return (
    <div>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        data-passed={isValid ? 'true' : 'false'}
      />
      <ul>
        <li data-passed={isAtLeast10Chars ? 'true' : 'false'}>
          At least 10 characters
        </li>
        <li data-passed={hasUppercase ? 'true' : 'false'}>
          An uppercase letter
        </li>
        <li data-passed={hasDigit ? 'true' : 'false'}>
          A digit
        </li>
        <li data-passed={hasSymbol ? 'true' : 'false'}>
          A symbol
        </li>
      </ul>
    </div>
  );
};

export { PasswordPolicyMeter };
