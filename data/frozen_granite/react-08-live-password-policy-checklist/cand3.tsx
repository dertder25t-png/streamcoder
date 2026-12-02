import React, { useState, useEffect, useRef, ChangeEvent } from 'react';

type PasswordPolicyMeterProps = {
  onValidChange?: (valid: boolean) => void;
};

const createPasswordPolicyMeter = (props: PasswordPolicyMeterProps): React.FC<{ placeholder?: string }> => {
  const { onValidChange } = props;
  const [password, setPassword] = useState<string>('');
  const [validState, setValidState] = useState<boolean>(false);
  const [lastValidity, setLastValidity] = useState<boolean>(false);
  const onChangeRef = useRef<ChangeEvent<HTMLInputElement> | null>(null);

  // Rules
  const minLengthRule = password.length >= 10;
  const hasUpperRule = password.split('').some(c => /[A-Z]/.test(c));
  const hasDigitRule = password.split('').some(c => /[0-9]/.test(c));
  // Symbol: any non-whitespace character that is not alphanumeric
  const hasSymbolRule = password.split('').some(c => /[^\s\w]/.test(c));

  const overallValid = minLengthRule && hasUpperRule && hasDigitRule && hasSymbolRule;

  // Update lastValidity and fire onValidChange only when it changes
  useEffect(() => {
    if (validState === overallValid) return;
    setValidState(overallValid);
    setLastValidity(overallValid);
    if (onValidChange) {
      onValidChange(overallValid);
    }
  }, [password, onValidChange]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newPass = e.target.value;
    setPassword(newPass);
    onChangeRef.current = e;
  };

  const setLastChangeRef = useRef<ChangeEvent<HTMLInputElement> | null>(null);
  // Ensure lastValidity is updated after the effect runs (synchronous call)
  useEffect(() => {
    setLastChangeRef.current = onChangeRef.current;
  }, []);

  // Determine rule pass status for rendering
  const minLenPassed = password.length >= 10;
  const upperPassed = password.split('').some(c => /[A-Z]/.test(c));
  const digitPassed = password.split('').some(c => /[0-9]/.test(c));
  const symbolPassed = password.split('').some(c => /[^\s\w]/.test(c));

  return (
    <div className="password-policy-meter">
      <input
        type="password"
        placeholder={props.placeholder ?? 'Enter password'}
        value={password}
        onChange={handleChange}
        onBlur={() => {
          // Ensure effect runs if not already scheduled (happens automatically)
        }}
      />
      <ul className="rules">
        <li>
          At least 10 characters{' '}
          <span
            data-passed={minLenPassed ? 'true' : 'false'}
          >
            {minLenPassed ? '✓' : '✗'}
          </span>
        </li>
        <li>
          Uppercase letter{' '}
          <span
            data-passed={upperPassed ? 'true' : 'false'}
          >
            {upperPassed ? '✓' : '✗'}
          </span>
        </li>
        <li>
          Digit{' '}
          <span
            data-passed={digitPassed ? 'true' : 'false'}
          >
            {digitPassed ? '✓' : '✗'}
          </span>
        </li>
        <li>
          Symbol{' '}
          <span
            data-passed={symbolPassed ? 'true' : 'false'}
          >
            {symbolPassed ? '✓' : '✗'}
          </span>
        </li>
      </ul>
    </div>
  );
};

export const PasswordPolicyMeter = createPasswordPolicyMeter;
