import React, { useState, useEffect, useRef } from 'react';

interface RevealableTokenProps {
  token: string;
}

const RevealableToken: React.FC<RevealableTokenProps> = ({ token }) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const copyTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const toggleReveal = () => {
    setIsRevealed(!isRevealed);
  };

  const copyToken = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setIsRevealed(false);
      copyTimeoutRef.current = window.setTimeout(() => {
        setIsRevealed(true);
      }, 2000);
    } catch (err) {
      console.error('Failed to copy token: ', err);
    }
  };

  const maskedToken = isRevealed ? token : '•'.repeat(token.length);
  const buttonLabel = isRevealed ? 'Hide' : 'Show';

  if (!token) {
    return <div>No token provided</div>;
  }

  return (
    <div>
      <p>{maskedToken}</p>
      <button onClick={toggleReveal}>{buttonLabel}</button>
      {isRevealed && <button onClick={copyToken}>Copy</button>}
    </div>
  );
};

export { RevealableToken };
