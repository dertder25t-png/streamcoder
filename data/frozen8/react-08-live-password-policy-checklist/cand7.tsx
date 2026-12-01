import React, { useState, useEffect } from 'react';

interface PasswordPolicyMeterProps {
  onValidChange: (isValid: boolean) => void;
}

const PasswordPolicyMeter: React.FC<PasswordPolicyMeterProps> = ({ onValidChange }) => {
  const [password, setPassword] = useState('');
  const [isLongEnough, setIsLongEnough] = useState(false);
  const [hasUppercase, setHasUppercase] = useState(false);
  const [hasDigit, setHasDigit] = useState(false);
  const [hasSymbol, setHasSymbol] = useState(false);
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    const checkRules = () => {
      const isLong = password.length >= 10;
      const hasUpper = /[A-Z]/.test(password);
      const hasDigit = /\d/.test(password);
      const hasSymbol = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

      setIsLongEnough(isLong);
      setHasUppercase(hasUpper);
      setHasDigit(hasDigit);
      setHasSymbol(hasSymbol);

      const newIsValid = isLong && hasUpper && hasDigit && hasSymbol;
      setIsValid(newIsValid);

      if (newIsValid !== isValid) {
        onValidChange(newIsValid);
      }
    };

    checkRules();
  }, [password, isValid, onValidChange]);

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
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
        <li data-passed={isLongEnough.toString()}>At least 10 characters</li>
        <li data-passed={hasUppercase.toString()}>An uppercase letter</li>
        <li data-passed={hasDigit.toString()}>A digit</li>
        <li data-passed={hasSymbol.toString()}>A symbol</li>
      </ul>
    </div>
  );
};

export { PasswordPolicyMeter };
