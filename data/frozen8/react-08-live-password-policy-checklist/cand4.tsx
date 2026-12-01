import React, { useState, useEffect } from 'react';

interface PasswordPolicyMeterProps {
  onValidChange: (isValid: boolean) => void;
}

const PasswordPolicyMeter: React.FC<PasswordPolicyMeterProps> = ({ onValidChange }) => {
  const [password, setPassword] = useState('');
  const [rules, setRules] = useState([
    { rule: 'At least 10 characters', passed: false },
    { rule: 'An uppercase letter', passed: false },
    { rule: 'A digit', passed: false },
    { rule: 'A symbol', passed: false },
  ]);

  useEffect(() => {
    let isValid = true;
    const updatedRules = rules.map(rule => {
      if (rule.rule === 'At least 10 characters') {
        rule.passed = password.length >= 10;
      } else if (rule.rule === 'An uppercase letter') {
        rule.passed = /[A-Z]/.test(password);
      } else if (rule.rule === 'A digit') {
        rule.passed = /\d/.test(password);
      } else if (rule.rule === 'A symbol') {
        rule.passed = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
      }
      if (!rule.passed) isValid = false;
      return rule;
    });
    setRules(updatedRules);
    if (isValid !== onValidChange(prevValid => {
      if (isValid !== prevValid) {
        onValidChange(isValid);
        return isValid;
      }
      return prevValid;
    })) {
      onValidChange(isValid);
    }
  }, [password, rules, onValidChange]);

  return (
    <div>
      <input
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        data-password={password}
      />
      <ul>
        {rules.map((rule, index) => (
          <li key={index} data-passed={rule.passed ? 'true' : 'false'}>
            {rule.rule}
          </li>
        ))}
      </ul>
    </div>
  );
};

export { PasswordPolicyMeter };
