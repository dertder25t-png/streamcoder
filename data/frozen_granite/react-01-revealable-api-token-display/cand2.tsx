import React, { useState, useEffect, useMemo } from 'react';

export interface RevealableTokenProps {
  token: string;
}

const RevealableToken: React.FC<RevealableTokenProps> = ({ token }) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [copyTimerId, setCopyTimerId] = useState<NodeJS.Timeout | null>(null);

  // Handle token change: mask new token and hide if currently revealed
  useEffect(() => {
    if (isRevealed && token.length > 0) {
      setIsRevealed(false);
    }
  }, [token, isRevealed]);

  // Clean up timer on unmount or when token changes
  useEffect(() => {
    return () => {
      if (copyTimerId !== null) {
        clearTimeout(copyTimerId);
      }
    };
  }, []);

  const handleShow = () => {
    setIsRevealed(!isRevealed);
  };

  const handleCopy = () => {
    if (token.length === 0) return;
    setIsCopied(true);
    navigator.clipboard.writeText(token).catch(() => {
      // clipboard write may fail in some environments; ignore silently
    });

    // Set timer to clear copied state after 2000 ms
    if (copyTimerId !== null) {
      clearTimeout(copyTimerId);
    }
    copyTimerId = setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  const maskedToken = token.length === 0 ? '' : token.replace(/./g, '•');
  const visibleToken = isRevealed ? token : maskedToken;
  const showLabel = isRevealed ? 'Hide' : 'Show';

  const handleHide = () => {
    setIsRevealed(false);
  };

  // Reset copied state if token prop changes while revealed? Not required; timer cleans up.
  // Only ensure copy state resets on unmount via cleanup; on prop change we don't need to reset copy state.

  return (
    <div className="revealable-token">
      {token.length === 0 ? (
        <div className="no-token">No token provided</div>
      ) : (
        <>
          <div className="token-display">{visibleToken}</div>
          <div className="controls">
            <button onClick={handleShow} className="show-hide-btn">
              {showLabel}
            </button>
            <button
              onClick={handleCopy}
              className="copy-btn"
              disabled={isCopied}
            >
              {isCopied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default RevealableToken;
