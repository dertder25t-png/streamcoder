import React, { useState, useEffect } from 'react';

const RevealableToken: React.FC<{ token: string }> = ({ token }) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [copyTimer, setCopyTimer] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (copyTimer) {
      clearTimeout(copyTimer);
    }
    setCopyTimer(null);
    setCopySuccess(false);
  }, []);

  useEffect(() => {
    if (isRevealed && token) {
      setIsRevealed(false);
    }
  }, [token]);

  const toggleReveal = () => {
    setIsRevealed(!isRevealed);
  };

  const handleCopy = async () => {
    if (token) {
      try {
        await navigator.clipboard.writeText(token);
        setCopySuccess(true);
        setCopyTimer(setTimeout(() => setCopySuccess(false), 2000));
      } catch (err) {
        console.error('Failed to copy token: ', err);
      }
    }
  };

  const displayedToken = isRevealed ? token : '•'.repeat(token.length);

  return (
    <div>
      <span>{token ? displayedToken : 'No token provided'}</span>
      {token && (
        <button onClick={toggleReveal}>
          {isRevealed ? 'Hide' : 'Show'}
        </button>
      )}
      {token && (
        <button onClick={handleCopy}>
          {copySuccess ? 'Copied' : 'Copy'}
        </button>
      )}
    </div>
  );
};

export { RevealableToken };
