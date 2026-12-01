import React from 'react';

interface HighlightedSnippetProps {
  code: string;
  highlightLines: string;
}

const HighlightedSnippet: React.FC<HighlightedSnippetProps> = ({ code, highlightLines }) => {
  const lines = code.split(/\r?\n/);
  const highlightRanges = highlightLines.split(',').map(range => {
    const [start, end] = range.split('-').map(Number);
    return { start, end };
  });

  const isLineHighlighted = (lineNumber: number): boolean => {
    return highlightRanges.some(range => {
      if (range.end === undefined) {
        return lineNumber === range.start;
      }
      return lineNumber >= range.start && lineNumber <= range.end;
    });
  };

  return (
    <pre>
      {lines.map((line, index) => (
        <span key={index} data-highlighted={isLineHighlighted(index + 1)}>
          {line}
          <br />
        </span>
      ))}
    </pre>
  );
};

export { HighlightedSnippet };
