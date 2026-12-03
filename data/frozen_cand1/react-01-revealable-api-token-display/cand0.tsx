import React, { useState, useEffect, useRef } from 'react';

// Tricky edge cases:
// - Empty token should render "No token provided" with no buttons.
// - Changing the token prop while revealed should re-mask the new token.
// - Copy button should clear its timer on unmount.
// - Show/Hide button should switch labels and states correctly.

export const RevealableToken = ({ token }: { token: string }) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setIsRevealed(false);
      copyTimerRef.current = window.setTimeout(() => {
        setIsRevealed(true);
      }, 2000);
    } catch (error) {
      if (error instanceof Error) {
        console.error('Failed to copy token:', error.name, error.message);
      }
    }
  };

  const maskedToken = isRevealed ? token : '•'.repeat(token.length);

  return (
    <div>
      <span>{maskedToken}</span>
      {token && (
        <>
          <button onClick={() => setIsRevealed(!isRevealed)}>
            {isRevealed ? 'Hide' : 'Show'}
          </button>
          <button onClick={handleCopy}>Copy</button>
        </>
      )}
    </div>
  );
};
