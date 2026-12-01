import React, { useState, useRef } from 'react';

type Column = {
  key: string;
  label: string;
  numeric?: boolean;
};

type Row = Record<string, string | number>;

type SortState = 'ascending' | 'descending' | 'none';

export const SortableTable = ({ rows, columns }: { rows: Row[]; columns: Column[] }) => {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortState>('ascending');
  const prevSortKey = useRef<string | null>(null);

  const handleSortClick = (key: string) => {
    if (key === sortKey) {
      setSortDirection(prevSortDirection => {
        switch (prevSortDirection) {
          case 'ascending':
            return 'descending';
          case 'descending':
            return 'none';
          case 'none':
            return 'ascending';
          default:
            return 'ascending';
        }
      });
    } else {
      setSortKey(key);
      setSortDirection('ascending');
    }
    prevSortKey.current = key;
  };

  const sortedRows = rows.slice().sort((a, b) => {
    const valueA = a[sortKey as string];
    const valueB = b[sortKey as string];
    if (columns.some(col => col.key === sortKey && col.numeric)) {
      return (valueA as number) - (valueB as number);
    } else {
      return valueA.toString().localeCompare(valueB.toString(), 'en', { sensitivity: 'base' });
    }
  });

  if (sortDirection === 'descending') {
    sortedRows.reverse();
  }

  return (
    <table>
      <thead>
        <tr>
          {columns.map(col => (
            <th
              key={col.key}
              onClick={() => handleSortClick(col.key)}
              aria-sort={sortKey === col.key ? sortDirection : 'none'}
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
