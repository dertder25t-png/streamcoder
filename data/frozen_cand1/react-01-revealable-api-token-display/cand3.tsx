import React, { useState, useEffect, useRef } from 'react';

/**
 * RevealableToken component that masks an API token with bullet characters,
 * provides a Show/Hide toggle, and a Copy button.
 * 
 * @param {string} token - The API token to be displayed.
 * @returns {JSX.Element} - The rendered component.
 */
export const RevealableToken: React.FC<{ token: string }> = ({ token }) => {
    const [isRevealed, setIsRevealed] = useState(false);
    const [showCopied, setShowCopied] = useState(false);
    const timeoutRef = useRef<number | null>(null);

    useEffect(() => {
        if (showCopied) {
            timeoutRef.current = window.setTimeout(() => setShowCopied(false), 2000);
        }
        return () => {
            if (timeoutRef.current) {
                window.clearTimeout(timeoutRef.current);
            }
        };
    }, [showCopied]);

    const toggleReveal = () => {
        setIsRevealed(!isRevealed);
    };

    const handleCopy = async () => {
        try {
            if (token) {
                await navigator.clipboard.writeText(token);
                setShowCopied(true);
            }
        } catch (error: unknown) {
            if (error instanceof Error) {
                console.error('Copy failed:', error.message);
            }
        }
    };

    if (!token) {
        return <div>No token provided</div>;
    }

    const displayedToken = isRevealed ? token : '•'.repeat(token.length);

    return (
        <div>
            <span>{displayedToken}</span>
            <button onClick={toggleReveal}>{isRevealed ? 'Hide' : 'Show'}</button>
            {isRevealed && <button onClick={handleCopy}>Copy</button>}
            {showCopied && <span>Copied</span>}
        </div>
    );
};
