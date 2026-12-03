import React, { useState, useCallback } from 'react';

interface Column {
  key: string;
  label: string;
  numeric?: boolean;
}

interface Row extends Record<string, string | number> {}

export const SortableTable = ({ rows, columns }: { rows: Row[]; columns: Column[] }) => {
  // Edge cases:
  // - What if rows are empty or columns are empty?
  // - How should we handle sorting if a column has non-string values?
  // - What happens if a column is sorted multiple times?
  // - How do we manage the state of multiple columns?

  const [sortColumn, setSortColumn] = useState<{ key: string; direction: 'asc' | 'desc' | 'none' } | null>(null);
  const [sortedRows, setSortedRows] = useState<Row[]>(rows);

  const toggleSort = useCallback((column: Column) => {
    if (sortColumn?.key === column.key) {
      if (sortColumn.direction === 'asc') {
        setSortColumn({ key: column.key, direction: 'desc' });
      } else if (sortColumn.direction === 'desc') {
        setSortColumn({ key: column.key, direction: 'none' });
      } else {
        setSortColumn({ key: column.key, direction: 'asc' });
      }
    } else {
      setSortColumn({ key: column.key, direction: 'asc' });
    }
  }, [sortColumn]);

  const handleSort = useCallback((column: Column) => {
    return (a: Row, b: Row) => {
      const aValue = a[column.key];
      const bValue = b[column.key];
      if (column.numeric) {
        return aValue - bValue;
      } else {
        return aValue.toString().localeCompare(bValue.toString(), 'en', { sensitivity: 'base' });
      }
    };
  }, []);

  useEffect(() => {
    if (sortColumn) {
      const sorted = [...rows].sort(handleSort(columns.find(col => col.key === sortColumn.key)!));
      setSortedRows(sorted);
    } else {
      setSortedRows(rows);
    }
  }, [sortColumn, rows, columns]);

  return (
    <table>
      <thead>
        <tr>
          {columns.map(column => (
            <th key={column.key} onClick={() => toggleSort(column)} aria-sort={sortColumn?.key === column.key ? sortColumn.direction : 'none'}>
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sortedRows.map((row, index) => (
          <tr key={index}>
            {columns.map(column => (
              <td key={column.key}>{row[column.key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
