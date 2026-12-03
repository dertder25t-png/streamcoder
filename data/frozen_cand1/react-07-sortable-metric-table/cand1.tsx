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

    let newDirection: SortState['direction'];
    if (currentKey === key) {
      newDirection = currentDirection === 'ascending' ? 'descending' : 'none';
    } else {
      newDirection = 'ascending';
    }

    setSortState({ key, direction: newDirection });
  };

  const sortedRows = rows.slice().sort((a, b) => {
    const { key, direction } = sortState;
    if (!key) return 0;

    const valueA = a[key];
    const valueB = b[key];

    if (direction === 'ascending') {
      if (columns.find(col => col.key === key)?.numeric) {
        return (valueA as number) - (valueB as number);
      } else {
        return (valueA as string).localeCompare(valueB as string, 'en', { numeric: true });
      }
    } else {
      if (columns.find(col => col.key === key)?.numeric) {
        return (valueB as number) - (valueA as number);
      } else {
        return (valueB as string).localeCompare(valueA as string, 'en', { numeric: true });
      }
    }
  });

  return (
    <table>
      <thead>
        <tr>
          {columns.map(col => (
            <th
              key={col.key}
              onClick={() => handleSort(col.key)}
              aria-sort={
                sortState.key === col.key
                  ? sortState.direction
                  : 'none' as 'ascending' | 'descending' | 'none'
              }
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
