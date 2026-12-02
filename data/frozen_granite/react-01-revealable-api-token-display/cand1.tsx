import React, { useState, useEffect, useRef } from 'react';

interface RevealableTokenProps {
  token: string;
}

export function RevealableToken({ token }: RevealableTokenProps) {
  const [isRevealed, setIsRevealed] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const copyLabelRef = useRef<string>('Copy');

  // Reset timer on unmount or when token changes (handled separately for token changes)
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    // Reset timer and label when token changes to ensure proper state
    if (isRevealed) {
      setIsRevealed(false); // mask automatically on prop change while revealed
      copyLabelRef.current = 'Copy';
    }
    // Clear any pending timer from previous copy action
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [token]);

  const handleShow = () => {
    setIsRevealed(!isRevealed);
  };

  const handleCopy = () => {
    copyLabelRef.current = 'Copying...';
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      // Fallback if clipboard API not supported
      return;
    }
    navigator.clipboard.writeText(token);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      copyLabelRef.current = 'Copy';
    }, 2000);
  };

  const handleHide = () => {
    setIsRevealed(false);
    copyLabelRef.current = 'Copy';
  };

  // Handle direct "Hide" button click when revealed
  const handleHideClick = () => {
    handleHide();
  };

  if (token === '') {
    return (
      <div>
        <p>No token provided</p>
        {/* No Show/Hide/Copy buttons */}
      </div>
    );
  }

  const displayToken = isRevealed ? token : token.replace(/./g, '\u2266');

  return (
    <div className="revealable-token">
      <span>{displayToken}</span>
      <button
        onClick={isRevealed ? handleHideClick : handleShow}
        aria-label={isRevealed ? 'Hide token' : 'Show token'}
      >
        {isRevealed ? 'Hide' : 'Show'}
      </button>
      <button
        onClick={handleCopy}
        disabled={copyLabelRef.current !== 'Copy'}
        aria-label={copyLabelRef.current}
      >
        {copyLabelRef.current}
      </button>
    </div>
  );
}
