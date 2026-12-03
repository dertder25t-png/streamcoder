import React, { useState, useEffect, useRef } from 'react';

// Tricky edge cases:
// - Empty token should render "No token provided" with no Show or Copy buttons.
// - Changing the token prop while revealed should re-mask the new token.
// - The "Copy" button should clear its timer on unmount.
// - The "Show" button should switch to "Hide" when clicked.

export const RevealableToken = ({ token }: { token: string }) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setIsRevealed(false); // Re-mask the token when the prop changes
  }, [token]);

  const handleCopy = async () => {
    try {
      if (token) {
        await navigator.clipboard.writeText(token);
        setCopySuccess(true);
        timeoutRef.current = setTimeout(() => {
          setCopySuccess(false);
          timeoutRef.current = null;
        }, 2000);
      }
    } catch (error) {
      if (error instanceof Error) {
        console.error('Error copying token:', error.name, error.message);
      }
    }
  };

  const tokenDisplay = isRevealed ? token : '•'.repeat(token.length);

  return (
    <div>
      <span>{tokenDisplay}</span>
      {token ? (
        <>
          <button onClick={() => setIsRevealed(!isRevealed)}>
            {isRevealed ? 'Hide' : 'Show'}
          </button>
          <button onClick={handleCopy}>
            {copySuccess ? 'Copied' : 'Copy'}
          </button>
        </>
      ) : (
        <span>No token provided</span>
      )}
    </div>
  );
};
