import React, { useState, useEffect } from 'react';

interface PasswordPolicyMeterProps {
  onValidChange: (isValid: boolean) => void;
}

const PasswordPolicyMeter: React.FC<PasswordPolicyMeterProps> = ({ onValidChange }) => {
  const [password, setPassword] = useState('');
  const [isUppercase, setIsUppercase] = useState(false);
  const [isDigit, setIsDigit] = useState(false);
  const [isSymbol, setIsSymbol] = useState(false);
  const [lengthValid, setLengthValid] = useState(false);

  useEffect(() => {
    let isValid = lengthValid && isUppercase && isDigit && isSymbol;
    onValidChange(isValid);

    return () => {
      onValidChange(false); // Cleanup: reset on unmount
    };
  }, [lengthValid, isUppercase, isDigit, isSymbol, onValidChange]);

  useEffect(() => {
    const hasUppercase = /[A-Z]/.test(password);
    const hasDigit = /\d/.test(password);
    const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const lengthValid = password.length >= 10;

    setIsUppercase(hasUppercase);
    setIsDigit(hasDigit);
    setIsSymbol(hasSymbol);
    setLengthValid(lengthValid);
  }, [password]);

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = event.target.value;
    setPassword(newPassword);
  };

  return (
    <div>
      <input
        type="password"
        value={password}
        onChange={handlePasswordChange}
        placeholder="Enter your password"
      />
      <ul>
        <li data-passed={lengthValid ? 'true' : 'false'}>At least 10 characters</li>
        <li data-passed={isUppercase ? 'true' : 'false'}>An uppercase letter</li>
        <li data-passed={isDigit ? 'true' : 'false'}>A digit</li>
        <li data-passed={isSymbol ? 'true' : 'false'}>A symbol</li>
      </ul>
    </div>
  );
};

export { PasswordPolicyMeter };
