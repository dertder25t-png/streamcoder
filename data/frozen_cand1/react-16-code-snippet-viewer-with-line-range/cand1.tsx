import React from 'react';

interface HighlightedSnippetProps {
  code: string;
  highlightLines: string;
}

const HighlightedSnippet: React.FC<HighlightedSnippetProps> = ({ code, highlightLines }) => {
  const lines = code.split(/\r?\n/);
  const highlightRanges = highlightLines.split(',').map(range => {
    const [start, end] = range.split('-').map(Number);
    return { start, end: end || start };
  });

  const isLineHighlighted = (lineIndex: number) => {
    return highlightRanges.some(range => {
      if (range.start <= lineIndex && lineIndex <= range.end) {
        return true;
      }
      return false;
    });
  };

  return (
    <pre>
      {lines.map((line, index) => (
        <div
          key={index}
          data-highlighted={isLineHighlighted(index) ? 'true' : 'false'}
        >
          {line}
        </div>
      ))}
    </pre>
  );
};

export { HighlightedSnippet };
