import React from 'react';

interface HighlightedSnippetProps {
    code: string;
    highlightLines: string;
}

const HighlightedSnippet: React.FC<HighlightedSnippetProps> = ({ code, highlightLines }) => {
    // Split the code into lines, handling both \n and \r\n
    const lines = code.split(/\r?\n/);

    // Parse the highlightLines string into an array of line numbers
    const highlightSet = new Set<number>();
    highlightLines.split(',').forEach(range => {
        const [start, end] = range.split('-').map(Number);
        if (!isNaN(start)) {
            highlightSet.add(start);
            if (end && !isNaN(end) && end >= start) {
                for (let i = start; i <= end; i++) {
                    highlightSet.add(i);
                }
            }
        }
    });

    return (
        <pre>
            {lines.map((line, index) => (
                <code key={index + 1}>
                    {/* Add line number with padding */}
                    <span>{`${index + 1}`.padStart(3, ' ')}</span>
                    {/* Highlight the line if it's in the highlightSet */}
                    <span
                        data-highlighted={highlightSet.has(index + 1) ? 'true' : 'false'}
                        style={{ color: highlightSet.has(index + 1) ? 'yellow' : 'inherit' }}
                    >
                        {line}
                    </span>
                </code>
            ))}
        </pre>
    );
};

export { HighlightedSnippet };
