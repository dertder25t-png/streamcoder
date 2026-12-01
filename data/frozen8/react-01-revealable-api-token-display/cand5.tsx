import React, { useState, useEffect, useRef } from 'react';

export const RevealableToken: React.FC<{ token: string }> = ({ token }) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) {
        clearTimeout(copyTimer.current);
      }
    };
  }, []);

  const toggleReveal = () => {
    setIsRevealed(!isRevealed);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      alert('Copied');
      copyTimer.current = window.setTimeout(() => {
        alert('Copied');
        copyTimer.current = null;
      }, 2000);
    } catch (err) {
      console.error('Failed to copy token: ', err);
    }
  };

  const maskedToken = isRevealed ? token : '•'.repeat(token.length);

  if (token.trim() === '') {
    return (
      <div>
        No token provided
      </div>
    );
  }

  return (
    <div>
      <span>{maskedToken}</span>
      <button onClick={toggleReveal}>
        {isRevealed ? 'Hide' : 'Show'}
      </button>
      <button onClick={handleCopy}>
        Copy
      </button>
    </div>
  );
};
