import React, { useState } from 'react';

interface PasswordPolicyMeterProps {
  onValidChange: (isValid: boolean) => void;
}

const PasswordPolicyMeter: React.FC<PasswordPolicyMeterProps> = ({ onValidChange }) => {
  const [password, setPassword] = useState('');
  const [isLengthValid, setIsLengthValid] = useState(false);
  const [isUppercaseValid, setIsUppercaseValid] = useState(false);
  const [isDigitValid, setIsDigitValid] = useState(false);
  const [isSymbolValid, setIsSymbolValid] = useState(false);

  const checkPassword = (pwd: string) => {
    setIsLengthValid(pwd.length >= 10);
    setIsUppercaseValid(/[A-Z]/.test(pwd));
    setIsDigitValid(/\d/.test(pwd));
    setIsSymbolValid(/[!@#$%^&*(),.?":{}|<>]/.test(pwd));
  };

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newPwd = event.target.value;
    setPassword(newPwd);
    checkPassword(newPwd);

    if (newPwd === '') {
      onValidChange(false);
    } else {
      onValidChange(isLengthValid && isUppercaseValid && isDigitValid && isSymbolValid);
    }
  };

  return (
    <div>
      <input
        type="password"
        value={password}
        onChange={handlePasswordChange}
        data-length-passed={isLengthValid ? 'true' : 'false'}
        data-uppercase-passed={isUppercaseValid ? 'true' : 'false'}
        data-digit-passed={isDigitValid ? 'true' : 'false'}
        data-symbol-passed={isSymbolValid ? 'true' : 'false'}
      />
      <ul>
        <li data-passed={isLengthValid ? 'true' : 'false'}>At least 10 characters</li>
        <li data-passed={isUppercaseValid ? 'true' : 'false'}>An uppercase letter</li>
        <li data-passed={isDigitValid ? 'true' : 'false'}>A digit</li>
        <li data-passed={isSymbolValid ? 'true' : 'false'}>A symbol</li>
      </ul>
    </div>
  );
};

export { PasswordPolicyMeter };
