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

  return (
    <pre>
      {lines.map((line, index) => {
        const lineNumber = index + 1;
        const shouldHighlight = highlightRanges.some(({ start, end }) => lineNumber >= start && lineNumber <= end);
        return (
          <code key={index} data-highlighted={shouldHighlight ? 'true' : 'false'}>
            {lineNumber} {line}
          </code>
        );
      })}
    </pre>
  );
};

export { HighlightedSnippet };
