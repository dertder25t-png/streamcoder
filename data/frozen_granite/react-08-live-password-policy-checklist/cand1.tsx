import React, { useState, useEffect } from 'react';

type PasswordPolicyMeterProps = {
  onValidChange?: (isValid: boolean) => void;
};

export function PasswordPolicyMeter({ onValidChange }: PasswordPolicyMeterProps) {
  const [password, setPassword] = useState('');

  // Rules: 1) length >= 10, 2) at least one uppercase letter, 3) at least one digit, 4) at least one symbol (non-whitespace)
  const lengthOk = password.length >= 10;
  const upperOk = /[A-Z]/.test(password);
  const digitOk = /[0-9]/.test(password);
  const symbolOk = /[^\sA-Za-z0-9]/.test(password); // matches any non-whitespace, non-alphanumeric char

  const overallOk = lengthOk && upperOk && digitOk && symbolOk;

  // Track previous overall validity to avoid redundant onValidChange calls
  const [prevOverallOk, setPrevOverallOk] = useState<boolean>(false);

  useEffect(() => {
    if (prevOverallOk !== overallOk) {
      setPrevOverallOk(overallOk);
      if (onValidChange) {
        onValidChange(overallOk);
      }
    }
  }, [password, onValidChange, prevOverallOk, overallOk]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPassword(val);
  };

  return (
    <div className="password-policy-meter">
      <input
        type="password"
        value={password}
        onChange={handleChange}
        placeholder="Enter password"
        style={{ width: '100%', padding: '8px', fontFamily: 'inherit' }}
      />

      <ul className="rules-list">
        <li className={lengthOk ? 'passed' : 'failed'}>
          At least 10 characters
          <span data-passed={lengthOk ? 'true' : 'false'} />
        </li>
        <li className={upperOk ? 'passed' : 'failed'}>
          Contains uppercase letter
          <span data-passed={upperOk ? 'true' : 'false'} />
        </li>
        <li className={digitOk ? 'passed' : 'failed'}>
          Contains digit
          <span data-passed={digitOk ? 'true' : 'false'} />
        </li>
        <li className={symbolOk ? 'passed' : 'failed'}>
          Contains symbol
          <span data-passed={symbolOk ? 'true' : 'false'} />
        </li>
      </ul>
    </div>
  );
}
