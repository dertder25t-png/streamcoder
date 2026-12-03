import React, { useState, useEffect, useRef } from 'react';

export const RevealableToken: React.FC<{ token: string }> = ({ token }) => {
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
        console.error(`Failed to copy token: ${error.message}`);
      } else {
        console.error('Failed to copy token');
      }
    }
  };

  const toggleReveal = () => {
    setIsRevealed(!isRevealed);
  };

  const displayedToken = isRevealed ? token : token.replace(/./g, '•');

  return (
    <div>
      <span>{displayedToken}</span>
      {token && (
        <>
          <button onClick={toggleReveal}>
            {isRevealed ? 'Hide' : 'Show'}
          </button>
          <button onClick={handleCopy}>Copy</button>
        </>
      )}
    </div>
  );
};
