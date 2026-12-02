import React from 'react';

interface HighlightedSnippetProps {
    code: string;
    highlightLines: string;
}

const HighlightedSnippet: React.FC<HighlightedSnippetProps> = ({ code, highlightLines }) => {
    const lines = code.split(/\r?\n/);
    const highlightSet = new Set<number>();

    // Parse highlightLines and add to highlightSet
    highlightLines.split(',').forEach(range => {
        const [startStr, endStr] = range.split('-');
        const start = parseInt(startStr, 10);
        if (isNaN(start)) return;
        let end = parseInt(endStr, 10);
        if (isNaN(end)) end = start;
        for (let i = start; i <= end; i++) {
            if (i > 0 && i <= lines.length) highlightSet.add(i);
        }
    });

    return (
        <pre>
            {lines.map((line, index) => (
                <code
                    key={index + 1}
                    data-highlighted={highlightSet.has(index + 1) ? 'true' : 'false'}
                >
                    {index + 1}: {line}
                </code>
            ))}
        </pre>
    );
};

export { HighlightedSnippet };
