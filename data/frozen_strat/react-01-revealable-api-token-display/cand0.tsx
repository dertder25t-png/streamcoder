import React, { useState, useEffect, useRef } from 'react';

interface RevealableTokenProps {
  token: string;
}

const RevealableToken: React.FC<RevealableTokenProps> = ({ token }) => {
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

  const toggleReveal = () => {
    setIsRevealed(!isRevealed);
  };

  const displayedToken = isRevealed ? token : token.replace(/./g, '•');

  return (
    <div>
      <span>{displayedToken}</span>
      {token ? (
        <>
          <button onClick={toggleReveal}>
            {isRevealed ? 'Hide' : 'Show'}
          </button>
          <button onClick={handleCopy}>Copy</button>
        </>
      ) : (
        <span>No token provided</span>
      )}
    </div>
  );
};

export { RevealableToken };
