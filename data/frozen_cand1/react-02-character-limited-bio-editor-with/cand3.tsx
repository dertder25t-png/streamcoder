import React, { useState, useEffect } from 'react';

/**
 * Renders a limited character textarea with a counter and submit button.
 * @param maxLength - The maximum number of characters allowed.
 * @param warnAt - The number of characters at which to start warning.
 * @param onSubmit - The function to call when the form is submitted.
 */
export function LimitedTextArea({ maxLength, warnAt, onSubmit }: { maxLength: number; warnAt: number; onSubmit: (value: string) => void }) {
    const [value, setValue] = useState('');
    const [remaining, setRemaining] = useState(maxLength);

    useEffect(() => {
        setRemaining(maxLength - value.trim().length);
    }, [value, maxLength]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setValue(e.target.value);
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (value.trim().length > 0 && value.trim().length <= maxLength) {
            onSubmit(value.trim());
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <textarea value={value} onChange={handleChange} />
            <div>
                {`${remaining} characters left`}
                <span data-state={remaining <= 0 ? 'error' : remaining <= warnAt ? 'warning' : undefined}>
                    {remaining <= 0 ? 'Too long' : remaining <= warnAt ? 'Almost there' : ''}
                </span>
            </div>
            <button type="submit" disabled={value.trim().length === 0 || value.trim().length > maxLength}>
                Submit
            </button>
        </form>
    );
}
