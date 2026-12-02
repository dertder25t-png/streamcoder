import React, { useState, useCallback } from 'react';

export interface SortableTableProps {
  rows: Record<string, string | number>[];
  columns: { key: string; label: string; numeric?: boolean }[];
}

export const SortableTable: React.FC<SortableTableProps> = ({ rows, columns }) => {
  const [sortColumn, setSortColumn] = useState<{ key: string; direction: 'asc' | 'desc' | 'none' }>({ key: '', direction: 'none' });

  const handleSortClick = useCallback((key: string) => {
    if (key === sortColumn.key) {
      setSortColumn(prev => ({
        key,
        direction: prev.direction === 'asc' ? 'desc' : prev.direction === 'desc' ? 'none' : 'asc'
      }));
    } else {
      setSortColumn({ key, direction: 'asc' });
    }
  }, [sortColumn]);

  const sortedRows = rows.slice().sort((a, b) => {
    const valueA = columns.find(col => col.key === sortColumn.key)?.numeric ? a[sortColumn.key] as number : a[sortColumn.key] as string;
    const valueB = columns.find(col => col.key === sortColumn.key)?.numeric ? b[sortColumn.key] as number : b[sortColumn.key] as string;
    if (sortColumn.direction === 'asc') {
      return columns.find(col => col.key === sortColumn.key)?.numeric ? valueA - valueB : valueA.localeCompare(valueB);
    } else if (sortColumn.direction === 'desc') {
      return columns.find(col => col.key === sortColumn.key)?.numeric ? valueB - valueA : valueB.localeCompare(valueA);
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
              onClick={() => handleSortClick(col.key)}
              aria-sort={sortColumn.key === col.key ? sortColumn.direction : 'none'}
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
