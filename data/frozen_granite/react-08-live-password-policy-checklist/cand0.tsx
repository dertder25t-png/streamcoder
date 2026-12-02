import React, { useState, useEffect, useRef } from 'react';

interface PasswordPolicyMeterProps {
  onValidChange?: (isValid: boolean) => void;
}

const PasswordPolicyMeter: React.FC<PasswordPolicyMeterProps> = ({
  onValidChange,
}) => {
  const [password, setPassword] = useState('');
  const [isValidOverall, setIsValidOverall] = useState<boolean>(false);
  const lastValidityRef = useRef<boolean>(false);

  // Rules evaluation
  const rule1Passed = password.length >= 10;
  const rule2Passed = /[A-Z]/.test(password);
  const rule3Passed = /\d/.test(password);
  const symbolSet = /[!@#$%^&*(),.?":{}|<>]/; // typical symbol set
  const rule4Passed = password.length > 0 && /[!@#$%^&*(),.?":{}|<>]/.test(password); // ensures non-whitespace symbols

  const overallPassed = rule1Passed && rule2Passed && rule3Passed && rule4Passed;

  // Update lastValidityRef and call onValidChange only on transition
  useEffect(() => {
    const currentValidity = overallPassed;
    if (currentValidity !== lastValidityRef.current) {
      lastValidityRef.current = currentValidity;
      if (onValidChange) {
        onValidChange(currentValidity);
      }
    }
  }, [password]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPass = e.target.value;
    setPassword(newPass);
  };

  const renderRule = (
    ruleIndex: 1 | 2 | 3 | 4,
    rulePassed: boolean
  ) => {
    const ruleLabel = ruleIndex === 1 ? 'At least 10 characters' :
                      ruleIndex === 2 ? 'An uppercase letter' :
                      ruleIndex === 3 ? 'A digit' : 'A symbol';
    
    const dataPassed = rulePassed ? 'true' : 'false';
    
    const rule4IsSymbol = ruleIndex === 4;
    // For symbol rule, require at least one non-whitespace symbol
    const effectiveSymbolPassed = rule4IsSymbol
      ? rulePassed
      : rulePassed; // rule4Passed already accounts for non-whitespace via regex

    return (
      <div key={ruleIndex} className="rule-item">
        <span>{ruleLabel}</span>
        <span className="rule-status">
          {dataPassed}
        </span>
      </div>
    );
  };

  return (
    <div className="password-policy-meter">
      <input
        type="password"
        value={password}
        onChange={handleChange}
        placeholder="Enter password"
        className="password-input"
      />
      <div className="rules-list">
        <div key={1}>
          {renderRule(1, rule1Passed)}
        </div>
        <div key={2}>
          {renderRule(2, rule2Passed)}
        </div>
        <div key={3}>
          {renderRule(3, rule3Passed)}
        </div>
        <div key={4}>
          {renderRule(4, rule4Passed)}
        </div>
      </div>
    </div>
  );
};

export { PasswordPolicyMeter };
