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
  }).filter(range => range.start >= 1 && range.end >= range.start);

  return (
    <pre>
      {lines.map((line, index) => {
        const lineNumber = index + 1;
        const isHighlighted = highlightRanges.some(range => lineNumber >= range.start && lineNumber <= range.end);
        return (
          <code key={index} className="line" data-highlighted={isHighlighted ? 'true' : 'false'}>
            {lineNumber} {line}
          </code>
        );
      })}
    </pre>
  );
};

export { HighlightedSnippet };
