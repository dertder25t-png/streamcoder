import React, { useState, useEffect } from 'react';

interface Column {
  key: string;
  label: string;
  numeric?: boolean;
}

interface Row extends Record<string, string | number> {}

export const SortableTable: React.FC<{ rows: Row[]; columns: Column[] }> = ({ rows, columns }) => {
  const [sortedRows, setSortedRows] = useState<Row[]>(rows);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'ascending' | 'descending' | null>(null);

  useEffect(() => {
    setSortedRows(rows);
  }, [rows]);

  const handleSortClick = (key: string) => {
    if (sortColumn === key) {
      setSortDirection((prevDirection) => {
        if (prevDirection === 'ascending') return 'descending';
        if (prevDirection === 'descending') return 'none';
        return 'ascending';
      });
    } else {
      setSortColumn(key);
      setSortDirection('ascending');
    }
  };

  useEffect(() => {
    if (sortColumn !== null) {
      const sorted = [...rows].sort((a, b) => {
        const valueA = a[sortColumn];
        const valueB = b[sortColumn];
        if (columns.find((col) => col.key === sortColumn)?.numeric) {
          return (valueA as number) - (valueB as number);
        }
        return valueA.toString().localeCompare(valueB.toString(), undefined, { numeric: true });
      });
      if (sortDirection === 'descending') {
        sorted.reverse();
      }
      setSortedRows(sorted);
    }
  }, [sortColumn, sortDirection, rows, columns]);

  return (
    <table>
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.key}
              onClick={() => handleSortClick(column.key)}
              aria-sort={sortColumn === column.key ? (sortDirection ?? 'none') : 'none'}
            >
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sortedRows.map((row) => (
          <tr key={row[columns[0].key]}>
            {columns.map((column) => (
              <td key={column.key}>{row[column.key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
