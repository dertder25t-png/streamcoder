import React from 'react';

interface HighlightedSnippetProps {
  code: string;
  highlightLines: string;
}

const HighlightedSnippet: React.FC<HighlightedSnippetProps> = ({ code, highlightLines }) => {
  const lines = code.split(/\r?\n/);
  const highlightSet = new Set<number>();

  highlightLines.split(',').forEach(range => {
    const [startStr, endStr] = range.split('-');
    const start = parseInt(startStr, 10);
    if (isNaN(start)) return;

    const end = endStr ? parseInt(endStr, 10) : start;
    if (isNaN(end)) return;

    for (let i = Math.max(1, start); i <= Math.min(lines.length, end); i++) {
      highlightSet.add(i);
    }
  });

  return (
    <pre>
      {lines.map((line, index) => (
        <div
          key={index + 1}
          style={{ display: 'flex', alignItems: 'center' }}
        >
          <span style={{ marginRight: '4px' }}>
            {index + 1}
          </span>
          <div
            style={{
              flex: 1,
              whiteSpace: 'pre-wrap',
              backgroundColor: highlightSet.has(index + 1) ? '#f0f0f0' : 'transparent'
            }}
            data-highlighted={highlightSet.has(index + 1)}
          >
            {line}
          </div>
        </div>
      ))}
    </pre>
  );
};

export { HighlightedSnippet };
