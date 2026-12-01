import React, { useState, useEffect } from 'react';

const PasswordPolicyMeter: React.FC<{ onValidChange: (valid: boolean) => void }> = ({ onValidChange }) => {
  const [password, setPassword] = useState('');
  const [isLengthValid, setIsLengthValid] = useState(false);
  const [hasUppercase, setHasUppercase] = useState(false);
  const [hasDigit, setHasDigit] = useState(false);
  const [hasSymbol, setHasSymbol] = useState(false);

  const validatePassword = (password: string): void => {
    const lengthValid = password.length >= 10;
    const uppercaseValid = /[A-Z]/.test(password);
    const digitValid = /\d/.test(password);
    const symbolValid = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    setIsLengthValid(lengthValid);
    setHasUppercase(uppercaseValid);
    setHasDigit(digitValid);
    setHasSymbol(symbolValid);
  };

  useEffect(() => {
    validatePassword(password);
  }, [password]);

  useEffect(() => {
    const isValid = isLengthValid && hasUppercase && hasDigit && hasSymbol;
    onValidChange(isValid);
  }, [isLengthValid, hasUppercase, hasDigit, hasSymbol, onValidChange]);

  return (
    <div>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <ul>
        <li data-passed={isLengthValid ? 'true' : 'false'}>
          At least 10 characters: {isLengthValid ? '✅' : '❌'}
        </li>
        <li data-passed={hasUppercase ? 'true' : 'false'}>
          An uppercase letter: {hasUppercase ? '✅' : '❌'}
        </li>
        <li data-passed={hasDigit ? 'true' : 'false'}>
          A digit: {hasDigit ? '✅' : '❌'}
        </li>
        <li data-passed={hasSymbol ? 'true' : 'false'}>
          A symbol: {hasSymbol ? '✅' : '❌'}
        </li>
      </ul>
    </div>
  );
};

export { PasswordPolicyMeter };
