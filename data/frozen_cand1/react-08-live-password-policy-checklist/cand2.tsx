import React, { useState, useEffect } from 'react';

// Tricky edge cases:
// - What if onValidChange is not provided?
// - What if onValidChange throws an error?
// - What if the password input is cleared?

export const PasswordPolicyMeter: React.FC<{ onValidChange?: (valid: boolean) => void }> = ({ onValidChange }) => {
  const [password, setPassword] = useState('');
  const [valid, setValid] = useState(false);

  useEffect(() => {
    let currentTimeout: NodeJS.Timeout | null = null;

    const checkValidity = () => {
      const hasMinLength = password.length >= 10;
      const hasUppercase = /[A-Z]/.test(password);
      const hasDigit = /\d/.test(password);
      const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);

      const newValid = hasMinLength && hasUppercase && hasDigit && hasSymbol;

      if (newValid !== valid) {
        setValid(newValid);

        if (onValidChange) {
          try {
            onValidChange(newValid);
          } catch (error) {
            if (error instanceof Error) {
              console.error(`Error in onValidChange: ${error.name}, ${error.message}`);
            } else {
              console.error('Error in onValidChange:', error);
            }
          }
        }
      }
    };

    currentTimeout = setTimeout(checkValidity, 300);

    return () => {
      if (currentTimeout) {
        clearTimeout(currentTimeout);
      }
    };
  }, [password, valid, onValidChange]);

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = event.target.value;
    setPassword(newPassword);

    const hasMinLength = newPassword.length >= 10;
    const hasUppercase = /[A-Z]/.test(newPassword);
    const hasDigit = /\d/.test(newPassword);
    const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);

    const newValid = hasMinLength && hasUppercase && hasDigit && hasSymbol;

    if (newValid !== valid) {
      setValid(newValid);

      if (onValidChange) {
        try {
          onValidChange(newValid);
        } catch (error) {
          if (error instanceof Error) {
            console.error(`Error in onValidChange: ${error.name}, ${error.message}`);
          } else {
            console.error('Error in onValidChange:', error);
          }
        }
      }
    }

    const ruleElements = document.querySelectorAll('.password-rule');
    ruleElements.forEach((element, index) => {
      element.setAttribute('data-passed', newValid ? 'true' : 'false');
    });
  };

  return (
    <div>
      <input
        type="password"
        value={password}
        onChange={handlePasswordChange}
        placeholder="Enter your password"
      />
      <div className="password-rules">
        <div className="password-rule" data-passed={valid ? 'true' : 'false'}>At least 10 characters</div>
        <div className="password-rule" data-passed={valid ? 'true' : 'false'}>An uppercase letter</div>
        <div className="password-rule" data-passed={valid ? 'true' : 'false'}>A digit</div>
        <div className="password-rule" data-passed={valid ? 'true' : 'false'}>A symbol</div>
      </div>
    </div>
  );
};
