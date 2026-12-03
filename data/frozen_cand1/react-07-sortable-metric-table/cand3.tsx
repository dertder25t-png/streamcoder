import React, { useState, useCallback, useRef } from 'react';

// Trickiest edge cases:
// - What if a column key is not in a row?
// - What if a row has a key that doesn't match any column?
// - How to handle sorting on numeric vs non-numeric columns?
// - How to reset the sort order when clicking a different column?

export interface Column {
  key: string;
  label: string;
  numeric?: boolean;
}

export interface Row {
  [key: string]: string | number;
}

export const SortableTable: React.FC<{ rows: Row[]; columns: Column[] }> = ({ rows, columns }) => {
  const [sortOrder, setSortOrder] = useState<{ [key: string]: 'ascending' | 'descending' | 'none' }>({});
  const [sortedRows, setSortedRows] = useState<Row[]>(rows);
  const lastSortedColumnRef = useRef<string | null>(null);

  const handleClick = useCallback((columnKey: string) => {
    // Reset the sort order for all columns except the clicked one
    const newSortOrder: { [key: string]: 'ascending' | 'descending' | 'none' } = {};
    Object.keys(sortOrder).forEach(key => {
      if (key !== columnKey) {
        newSortOrder[key] = 'none';
      }
    });

    let newSortedRows = [...rows];
    const currentSortOrder = sortOrder[columnKey] || 'ascending';

    if (currentSortOrder === 'ascending') {
      newSortedRows.sort((a, b) => {
        const aValue = columnKey in a ? a[columnKey] : '';
        const bValue = columnKey in b ? b[columnKey] : '';
        if (columns[columnKey].numeric) {
          return (aValue as number) - (bValue as number);
        } else {
          return (aValue as string).localeCompare(bValue as string, 'en', { sensitivity: 'base' });
        }
      });
      newSortOrder[columnKey] = 'descending';
    } else if (currentSortOrder === 'descending') {
      newSortedRows.sort((a, b) => {
        const aValue = columnKey in a ? a[columnKey] : '';
        const bValue = columnKey in b ? b[columnKey] : '';
        if (columns[columnKey].numeric) {
          return (bValue as number) - (aValue as number);
        } else {
          return (bValue as string).localeCompare(aValue as string, 'en', { sensitivity: 'base' });
        }
      });
      newSortOrder[columnKey] = 'none';
    }

    setSortOrder(newSortOrder);
    setSortedRows(newSortedRows);
    lastSortedColumnRef.current = columnKey;
  }, [rows, sortOrder, columns]);

  return (
    <table>
      <thead>
        <tr>
          {columns.map(column => (
            <th
              key={column.key}
              onClick={() => handleClick(column.key)}
              aria-sort={sortOrder[column.key] || 'none'}
            >
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sortedRows.map(row => (
          <tr key={JSON.stringify(row)}>
            {columns.map(column => (
              <td key={column.key}>{column.key in row ? row[column.key] : ''}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
