import React, { useState, useEffect } from 'react';

export const RevealableToken: React.FC<{ token: string }> = ({ token }) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [copyTimer, setCopyTimer] = useState<number | null>(null);

  useEffect(() => {
    if (copyTimer) {
      clearTimeout(copyTimer);
      setCopyTimer(null);
    }
  }, []);

  useEffect(() => {
    setIsRevealed(false);
  }, [token]);

  const toggleVisibility = () => {
    setIsRevealed(!isRevealed);
  };

  const handleCopy = async () => {
    if (token) {
      try {
        await navigator.clipboard.writeText(token);
        alert('Copied');
        const timer = setTimeout(() => {
          setCopyTimer(null);
        }, 2000);
        setCopyTimer(timer);
      } catch (err) {
        console.error('Failed to copy: ', err);
      }
    }
  };

  const maskedToken = isRevealed ? token : '•'.repeat(token.length);

  return (
    <div>
      <span>{token ? maskedToken : 'No token provided'}</span>
      {token && (
        <>
          <button onClick={toggleVisibility}>
            {isRevealed ? 'Hide' : 'Show'}
          </button>
          <button onClick={handleCopy}>Copy</button>
        </>
      )}
    </div>
  );
};
