import React, { useState, useEffect } from 'react';

interface HighlightedSnippetProps {
  code: string;
  highlightLines: string;
}

const HighlightedSnippet: React.FC<HighlightedSnippetProps> = ({ code, highlightLines }) => {
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    const lines = code.split(/\r?\n/).map((line, index) => ({ content: line, lineNumber: index + 1 }));
    setLines(lines);
  }, [code]);

  useEffect(() => {
    const highlightRanges = highlightLines.split(',').map(range => {
      const [start, end] = range.split('-').map(Number);
      return { start, end };
    });

    const newLines = lines.map(line => {
      const isHighlighted = highlightRanges.some(range => {
        if (range.start <= range.end) {
          return line.lineNumber >= range.start && line.lineNumber <= range.end;
        } else {
          return line.lineNumber === range.start;
        }
      });
      return { ...line, isHighlighted };
    });

    setLines(newLines);
  }, [lines, highlightLines]);

  return (
    <pre>
      {lines.map(line => (
        <code key={line.lineNumber}>
          <span data-highlighted={line.isHighlighted}>
            {line.lineNumber}: {line.content}
          </span>
        </code>
      ))}
    </pre>
  );
};

export { HighlightedSnippet };
