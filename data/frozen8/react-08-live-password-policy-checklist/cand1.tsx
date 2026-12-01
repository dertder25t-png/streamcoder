import React, { useState } from 'react';

interface PasswordPolicyMeterProps {
  onValidChange: (isValid: boolean) => void;
}

const PasswordPolicyMeter: React.FC<PasswordPolicyMeterProps> = ({ onValidChange }) => {
  const [password, setPassword] = useState('');
  const [isUppercase, setIsUppercase] = useState(false);
  const [hasDigit, setHasDigit] = useState(false);
  const [hasSymbol, setHasSymbol] = useState(false);
  const [lengthValid, setLengthValid] = useState(false);

  const validatePassword = (pwd: string) => {
    setIsUppercase(/.*[A-Z].*/.test(pwd));
    setHasDigit(/.*\d/.test(pwd));
    setHasSymbol(/.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?].*/.test(pwd));
    setLengthValid(pwd.length >= 10);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const pwd = event.target.value.trim();
    setPassword(pwd);
    validatePassword(pwd);

    const isValid = isUppercase && hasDigit && hasSymbol && lengthValid;
    onValidChange(isValid);
  };

  React.useEffect(() => {
    validatePassword(password);
    const isValid = isUppercase && hasDigit && hasSymbol && lengthValid;
    onValidChange(isValid);
  }, [password, onValidChange]);

  return (
    <div>
      <input
        type="password"
        value={password}
        onChange={handleChange}
        data-testid="password-input"
      />
      <ul>
        <li data-passed={isUppercase ? 'true' : 'false'}>At least 1 uppercase letter</li>
        <li data-passed={hasDigit ? 'true' : 'false'}>At least 1 digit</li>
        <li data-passed={hasSymbol ? 'true' : 'false'}>At least 1 symbol</li>
        <li data-passed={lengthValid ? 'true' : 'false'}>At least 10 characters</li>
      </ul>
    </div>
  );
};

export { PasswordPolicyMeter };
