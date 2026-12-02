import React, { useState, useEffect, useRef } from 'react';

const RevealableToken: React.FC<{ token: string }> = ({ token }) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const copyTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setIsRevealed(false);
  }, [token]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      alert('Copied');
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        copyTimerRef.current = null;
      }, 2000);
    } catch (error) {
      if (error instanceof Error) {
        console.error(error.name, error.message);
      }
    }
  };

  const maskedToken = isRevealed ? token : '*'.repeat(token.length);

  return (
    <div>
      <p>{token ? maskedToken : 'No token provided'}</p>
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

export { RevealableToken };
