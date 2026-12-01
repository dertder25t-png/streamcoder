import React from 'react';

interface HighlightedSnippetProps {
  code: string;
  highlightLines: string;
}

const HighlightedSnippet: React.FC<HighlightedSnippetProps> = ({ code, highlightLines }) => {
  const lines = code.split(/\r?\n/);
  const highlightedLines = new Set(
    highlightLines
      .split(',')
      .flatMap(line => {
        const [start, end] = line.split('-').map(Number);
        if (end) {
          return Array.from({ length: end - start + 1 }, (_, i) => start + i);
        } else {
          return [start];
        }
      })
      .filter(line => line > 0 && line <= lines.length)
  );

  return (
    <pre>
      {lines.map((line, index) => (
        <div
          key={index + 1}
          data-highlighted={highlightedLines.has(index + 1)}
          style={{
            background: highlightedLines.has(index + 1) ? '#ffffcc' : 'white',
            padding: '2px 4px',
            whiteSpace: 'pre-wrap'
          }}
        >
          {index + 1}: {line}
        </div>
      ))}
    </pre>
  );
};

export { HighlightedSnippet };
