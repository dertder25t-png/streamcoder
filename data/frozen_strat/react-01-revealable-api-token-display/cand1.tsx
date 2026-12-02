import React, { useState, useEffect, useRef } from 'react';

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

  const toggleReveal = () => {
    setIsRevealed(!isRevealed);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setCopySuccess(true);
      timeoutRef.current = setTimeout(() => {
        setCopySuccess(false);
      }, 2000);
    } catch (error) {
      if (error instanceof Error) {
        console.error('Failed to copy token:', error.message);
      }
    }
  };

  if (!token) {
    return <div>No token provided</div>;
  }

  const displayToken = isRevealed ? token : '•'.repeat(token.length);

  return (
    <div>
      <span>{displayToken}</span>
      <button onClick={toggleReveal}>
        {isRevealed ? 'Hide' : 'Show'}
      </button>
      {isRevealed && (
        <button onClick={handleCopy}>
          {copySuccess ? 'Copied' : 'Copy'}
        </button>
      )}
    </div>
  );
};
