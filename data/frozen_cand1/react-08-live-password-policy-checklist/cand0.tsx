import React, { useState, useEffect } from 'react';

// Tricky edge cases:
// - What happens when the password is exactly 10 characters long but lacks an uppercase letter, digit, or symbol?
// - How should the component handle leading or trailing whitespace in the password?
// - What if the password is cleared (becomes an empty string)?
// - How should the component behave if the onValidChange callback is not provided?

interface PasswordPolicyMeterProps {
  onValidChange?: (isValid: boolean) => void;
}

const PasswordPolicyMeter: React.FC<PasswordPolicyMeterProps> = ({ onValidChange }) => {
  const [password, setPassword] = useState('');
  const [isUppercase, setIsUppercase] = useState(false);
  const [hasDigit, setHasDigit] = useState(false);
  const [hasSymbol, setHasSymbol] = useState(false);
  const [lengthValid, setLengthValid] = useState(false);

  useEffect(() => {
    const isValid = lengthValid && isUppercase && hasDigit && hasSymbol;
    if (onValidChange) {
      onValidChange(isValid);
    }
  }, [lengthValid, isUppercase, hasDigit, hasSymbol, onValidChange]);

  useEffect(() => {
    const hasUppercase = /[A-Z]/.test(password);
    const hasDigit = /\d/.test(password);
    const hasSymbol = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
    const lengthValid = password.length >= 10;

    setIsUppercase(hasUppercase);
    setHasDigit(hasDigit);
    setHasSymbol(hasSymbol);
    setLengthValid(lengthValid);
  }, [password]);

  return (
    <div>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        data-passed={password.length > 0 ? 'true' : 'false'}
      />
      <ul>
        <li data-passed={isUppercase ? 'true' : 'false'}>At least one uppercase letter</li>
        <li data-passed={hasDigit ? 'true' : 'false'}>At least one digit</li>
        <li data-passed={hasSymbol ? 'true' : 'false'}>At least one symbol</li>
        <li data-passed={lengthValid ? 'true' : 'false'}>At least 10 characters</li>
      </ul>
    </div>
  );
};

export { PasswordPolicyMeter };
