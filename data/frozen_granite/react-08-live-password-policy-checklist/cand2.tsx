import React, { useState, useEffect, useCallback } from 'react';

export interface PasswordPolicyMeterProps {
  onValidChange?: (valid: boolean) => void;
}

export const PasswordPolicyMeter: React.FC<PasswordPolicyMeterProps> = ({
  onValidChange,
}) => {
  const [password, setPassword] = useState('');
  const [overallValid, setOverallValid] = useState<boolean>(false);
  const [lastValidity, setLastValidity] = useState<boolean | null>(null);

  const rules = [
    { id: 'length', desc: 'At least 10 characters', check: checkLength },
    { id: 'uppercase', desc: 'Contains an uppercase letter', check: checkUppercase },
    { id: 'digit', desc: 'Contains a digit', check: checkDigit },
    { id: 'symbol', desc: 'Contains a symbol (non-alphanumeric, excluding whitespace)', check: checkSymbol },
  ];

  const checkLength = (pwd: string): boolean => pwd.length >= 10;
  const checkUppercase = (pwd: string): boolean => /[A-Z]/.test(pwd);
  const checkDigit = (pwd: string): boolean => /[0-9]/.test(pwd);
  const checkSymbol = (pwd: string): boolean => /[^\w\s]/.test(pwd);

  const updateRules = (pwd: string) => {
    const results: Record<string, boolean> = {};
    rules.forEach(rule => {
      results[rule.id] = rule.check(pwd);
    });
    // Determine overall validity: all rules must pass
    const allPassed = Object.values(results).every(v => v);
    setOverallValid(allPassed);

    // Update rule passed flags and fire onValidChange only if validity changed
    const rulesPassed = Object.values(results);
    setLastValidity(lastValidity ?? allPassed);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const pwd = e.target.value;
    setPassword(pwd);
    updateRules(pwd);
  };

  useEffect(() => {
    const pwd = password;
    const results: Record<string, boolean> = {};
    rules.forEach(rule => {
      results[rule.id] = rule.check(pwd);
    });
    const allPassed = Object.values(results).every(v => v);
    setOverallValid(allPassed);
    setLastValidity(null); // force recompute on first run
    updateRules(pwd);
  }, [password]);

  const handleValidChange = (valid: boolean) => {
    if (valid === overallValid) return;
    setLastValidity(valid);
    if (onValidChange) onValidChange(valid);
  };

  // Ensure onValidChange fires immediately for initial value
  useEffect(() => {
    if (lastValidity === null) {
      const initialValid = overallValid;
      if (onValidChange) onValidChange(initialValid);
    }
  }, []);

  return (
    <div className="password-policy-meter">
      <input
        type="password"
        value={password}
        onChange={handleChange}
        onBlur={() => {}} // keep live updates
        className="password-input"
      />
      <ul className="rules-list">
        {rules.map(rule => {
          const passed = rules.find(r => r.id === rule.id)?.check?.(password) ?? false;
          const dataPassed = passed ? 'true' : 'false';
          return (
            <li
              key={rule.id}
              className={`rule-item ${passed ? 'passed' : 'failed'}`}
              data-passed={dataPassed}
            >
              <span>{rule.desc}</span>
              <span className="check">{'✓' if passed else '✗'}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
