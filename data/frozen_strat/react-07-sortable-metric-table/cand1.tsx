import React, { useState, useEffect } from 'react';

interface Column {
  key: string;
  label: string;
  numeric?: boolean;
}

interface Row extends Record<string, string | number> {}

interface SortState {
  key: string | null;
  direction: 'ascending' | 'descending' | 'none';
}

const SortableTable: React.FC<{ rows: Row[]; columns: Column[] }> = ({ rows, columns }) => {
  const [sortState, setSortState] = useState<SortState>({ key: null, direction: 'none' });

  useEffect(() => {
    // Reset sort state when columns change
    setSortState({ key: null, direction: 'none' });
  }, [columns]);

  const handleSort = (key: string) => {
    const { key: currentKey, direction: currentDirection } = sortState;

    if (currentKey === key) {
      // Cycle through sorting states
      const newDirection = currentDirection === 'ascending' ? 'descending' : currentDirection === 'descending' ? 'none' : 'ascending';
      setSortState({ key, direction: newDirection });
    } else {
      // Start new column in ascending order
      setSortState({ key, direction: 'ascending' });
    }
  };

  const sortedRows = rows.slice().sort((a, b) => {
    const { key, direction } = sortState;
    if (key === null) return 0;

    const valueA = a[key] as unknown;
    const valueB = b[key] as unknown;

    if (direction === 'ascending') {
      if (columns.find(col => col.key === key)?.numeric) {
        return (valueA as number) - (valueB as number);
      } else {
        return String(valueA).localeCompare(String(valueB), undefined, { numeric: true });
      }
    } else if (direction === 'descending') {
      if (columns.find(col => col.key === key)?.numeric) {
        return (valueB as number) - (valueA as number);
      } else {
        return String(valueB).localeCompare(String(valueA), undefined, { numeric: true });
      }
    }
    return 0;
  });

  return (
    <table>
      <thead>
        <tr>
          {columns.map(col => (
            <th
              key={col.key}
              onClick={() => handleSort(col.key)}
              aria-sort={sortState.key === col.key ? sortState.direction : 'none'}
            >
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sortedRows.map((row, index) => (
          <tr key={index}>
            {columns.map(col => (
              <td key={col.key}>{row[col.key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export { SortableTable };
