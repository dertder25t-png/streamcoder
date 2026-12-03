import React from 'react';

// Tricky edge cases:
// - Empty code string should render nothing.
// - highlightLines with invalid formats (e.g., "2-3-4") should be ignored.
// - Out-of-bounds line numbers in highlightLines should be ignored.
// - Leading whitespace on indented code lines should be preserved.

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

  const renderLine = (line: string, index: number) => {
    const lineNumber = index + 1;
    const isHighlighted = highlightRanges.some(({ start, end }) => lineNumber >= start && lineNumber <= end);
    return (
      <div
        key={index}
        data-highlighted={isHighlighted}
        style={{
          backgroundColor: isHighlighted ? 'yellow' : 'transparent',
          padding: '2px 4px',
          whiteSpace: 'pre-wrap',
        }}
      >
        {line}
      </div>
    );
  };

  return (
    <div style={{ whiteSpace: 'pre-wrap' }}>
      {lines.map(renderLine)}
    </div>
  );
};

export { HighlightedSnippet };
