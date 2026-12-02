import React, { useState, useEffect, useMemo } from 'react';

interface RevealableTokenProps {
  token: string;
}

const RevealableToken: React.FC<RevealableTokenProps> = ({ token }: RevealableTokenProps) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [copyTimerId, setCopyTimerId] = useState<NodeJS.Timeout | null>(null);

  // Reset timer on unmount or when token changes
  useEffect(() => {
    if (copyTimerId !== null) {
      clearTimeout(copyTimerId);
    }

    // Set up a new timer if needed (only when we want to show "Copied")
    // but timer creation happens on copy click
    return () => {
      if (copyTimerId !== null) {
        clearTimeout(copyTimerId);
      }
    };
  }, [copyTimerId]);

  useEffect(() => {
    // When token prop changes, hide the token if it was revealed
    if (isRevealed && token !== '') {
      setIsRevealed(false);
    }
  }, [token, isRevealed]);

  const maskedToken = token.length > 0 ? token.replace(/./g, '•') : '';
  const visibleToken = token.length > 0 ? token : '';

  const toggleReveal = () => {
    setIsRevealed(!isRevealed);
  };

  const handleCopy = () => {
    if (token.trim() === '') return;

    setIsCopied(true);
    try {
      navigator.clipboard.writeText(token);
    } catch (err) {
      // If clipboard write fails, still show copied state briefly
      // but do not propagate the error
    }

    if (copyTimerId === null) {
      const timer = setTimeout(() => {
        setIsCopied(false);
        setCopyTimerId(null);
      }, 2000);
      setCopyTimerId(timer);
    }
  };

  // Clean up timer on unmount or when copy finishes
  useEffect(() => {
    if (copyTimerId !== null) {
      clearTimeout(copyTimerId);
      setCopyTimerId(null);
      setIsCopied(false);
    }
    return () => {
      if (copyTimerId !== null) {
        clearTimeout(copyTimerId);
      }
    };
  }, [copyTimerId]);

  const showRevealButton = token.length > 0;
  const copyButtonDisabled = token.trim() === '';

  if (token.trim() === '') {
    return (
      <div className="revealable-token">
        No token provided
      </div>
    );
  }

  return (
    <div className="revealable-token">
      {isRevealed ? (
        <span>{visibleToken}</span>
      ) : (
        <span>{maskedToken}</span>
      )}
      <div className="controls">
        {showRevealButton && (
          <button
            onClick={toggleReveal}
            className={isRevealed ? 'show-hide hide' : 'show-hide show'}
          >
            {isRevealed ? 'Hide' : 'Show'}
          </button>
        )}
        <button
          onClick={handleCopy}
          disabled={copyButtonDisabled}
          className={isCopied ? 'copied' : ''}
        >
          {isCopied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  );
};

export { RevealableToken };
