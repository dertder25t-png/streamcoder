import React from 'react';

interface HighlightedSnippetProps {
  code: string;
  highlightLines: string;
}

const HighlightedSnippet: React.FC<HighlightedSnippetProps> = ({ code, highlightLines }) => {
  // Splitting both \n and \r\n line endings and numbers lines starting at 1
  const lines = code.split(/\r?\n/).map((line, index) => ({ line, index: index + 1 }));

  // Parsing highlightLines to extract individual lines and ranges
  const highlightedLines = new Set<number>();
  highlightLines.split(',').forEach(range => {
    if (range.includes('-')) {
      const [start, end] = range.split('-').map(Number);
      for (let i = start; i <= end && i <= lines.length; i++) {
        highlightedLines.add(i);
      }
    } else {
      const line = Number(range);
      if (line >= 1 && line <= lines.length) {
        highlightedLines.add(line);
      }
    }
  });

  return (
    <pre>
      {lines.map(line => (
        <code key={line.index}>
          <span
            data-highlighted={highlightedLines.has(line.index) ? 'true' : 'false'}
            style={{
              backgroundColor: highlightedLines.has(line.index) ? 'yellow' : 'transparent',
            }}
          >
            {line.line}
          </span>
        </code>
      ))}
    </pre>
  );
};

export { HighlightedSnippet };
