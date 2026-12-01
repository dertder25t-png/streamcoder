import React from 'react';

interface HighlightedSnippetProps {
  code: string;
  highlightLines: string;
}

const HighlightedSnippet: React.FC<HighlightedSnippetProps> = ({ code, highlightLines }) => {
  const lines = code.split(/\r?\n/);
  const highlightSet = new Set<number>();

  // Parse highlightLines and populate the highlightSet
  highlightLines.split(',').forEach(range => {
    const [start, end] = range.split('-').map(Number);
    if (!isNaN(start)) {
      if (end) {
        if (!isNaN(end)) {
          for (let i = start; i <= end; i++) {
            highlightSet.add(i);
          }
        }
      } else {
        highlightSet.add(start);
      }
    }
  });

  return (
    <pre>
      {lines.map((line, index) => (
        <code key={index + 1}>
          <span
            data-highlighted={highlightSet.has(index + 1) ? 'true' : 'false'}
            style={{
              backgroundColor: highlightSet.has(index + 1) ? 'yellow' : 'transparent',
              display: 'block',
              padding: '0 4px',
            }}
          >
            {index + 1}: {line}
          </span>
        </code>
      ))}
    </pre>
  );
};

export { HighlightedSnippet };
