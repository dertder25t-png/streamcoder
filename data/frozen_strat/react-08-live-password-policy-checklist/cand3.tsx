import React, { useState, useEffect } from 'react';

const PasswordPolicyMeter: React.FC<{ onValidChange: (valid: boolean) => void }> = ({ onValidChange }) => {
  const [password, setPassword] = useState('');
  const [validity, setValidity] = useState(false);

  useEffect(() => {
    const isValid = validatePassword(password);
    if (isValid !== validity) {
      setValidity(isValid);
      onValidChange(isValid);
    }
  }, [password, onValidChange]);

  const validatePassword = (pw: string): boolean => {
    const hasMinLength = pw.length >= 10;
    const hasUppercase = /[A-Z]/.test(pw);
    const hasDigit = /\d/.test(pw);
    const hasSymbol = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pw);

    const ruleValidity = {
      'min-length': hasMinLength,
      'uppercase': hasUppercase,
      'digit': hasDigit,
      'symbol': hasSymbol
    };

    for (const rule in ruleValidity) {
      const checkbox = document.getElementById(rule);
      if (checkbox) {
        checkbox.setAttribute('data-passed', ruleValidity[rule] ? 'true' : 'false');
      }
    }

    return hasMinLength && hasUppercase && hasDigit && hasSymbol;
  };

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    setPassword(event.target.value);
  };

  return (
    <div>
      <input
        type="password"
        value={password}
        onChange={handlePasswordChange}
      />
      <ul>
        <li id="min-length" data-passed="false">At least 10 characters</li>
        <li id="uppercase" data-passed="false">An uppercase letter</li>
        <li id="digit" data-passed="false">A digit</li>
        <li id="symbol" data-passed="false">A symbol</li>
      </ul>
    </div>
  );
};

export { PasswordPolicyMeter };
