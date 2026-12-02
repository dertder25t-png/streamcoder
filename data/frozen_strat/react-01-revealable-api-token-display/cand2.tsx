import React, { useState, useEffect } from 'react';

interface RevealableTokenProps {
  token: string;
}

const RevealableToken: React.FC<RevealableTokenProps> = ({ token }) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [copyTimeout, setCopyTimeout] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (copyTimeout) {
      clearTimeout(copyTimeout);
      setCopyTimeout(null);
    }
  }, [copyTimeout]);

  useEffect(() => {
    setIsRevealed(false);
  }, [token]);

  const handleShowHide = () => {
    setIsRevealed(!isRevealed);
  };

  const handleCopy = async () => {
    try {
      if (isRevealed) {
        await navigator.clipboard.writeText(token);
        setCopyTimeout(setTimeout(() => setCopyTimeout(null), 2000));
      }
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Clipboard error: ${error.name}, ${error.message}`);
      }
    }
  };

  const displayToken = isRevealed ? token : '•'.repeat(token.length);

  return (
    <div>
      <p>{displayToken}</p>
      {!token && <p>No token provided</p>}
      {token && (
        <>
          <button onClick={handleShowHide}>
            {isRevealed ? 'Hide' : 'Show'}
          </button>
          <button onClick={handleCopy} disabled={!isRevealed}>
            Copy
          </button>
        </>
      )}
    </div>
  );
};

export { RevealableToken };
