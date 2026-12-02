import React, { useState, useEffect } from 'react';

export interface RevealableTokenProps {
  token: string;
}

export function RevealableToken({ token }: RevealableTokenProps) {
  const [revealed, setRevealed] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const copyTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  // Reset on prop changes (including token change)
  useEffect(() => {
    setRevealed(false);
    if (copied) {
      setCopied(false);
    }
    // clear any pending copy timer
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, [token]);

  if (token.length === 0) {
    return <div>No token provided</div>;
  }

  const masked = token.replace(/./g, '•');

  const handleShowHide = () => {
    setRevealed(!revealed);
  };

  const handleCopy = () => {
    setCopied(true);
    navigator.clipboard.writeText(token).catch(() => {
      // clipboard write may fail (e.g., without user gesture), ignore
    });
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  // cleanup on unmount
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const showLabel = revealed ? 'Hide' : 'Show';
  const copyLabel = copied ? 'Copied' : 'Copy';

  return (
    <div style={{ margin: '1rem' }}>
      {revealed ? <span>{token}</span> : <span>{masked}</span>}
      <button onClick={handleShowHide} style={{ margin: '0 0.5rem' }}>
        {showLabel}
      </button>
      <button onClick={handleCopy} style={{ margin: '0 0.5rem' }}>
        {copyLabel}
      </button>
    </div>
  );
}
