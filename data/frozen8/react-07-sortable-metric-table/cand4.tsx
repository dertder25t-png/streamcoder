import React, { useState, useEffect, useRef } from 'react';

interface Column {
  key: string;
  label: string;
  numeric?: boolean;
}

interface Row {
  [key: string]: string | number;
}

export const SortableTable: React.FC<{ rows: Row[]; columns: Column[] }> = ({ rows, columns }) => {
  const [sortedRows, setSortedRows] = useState<Row[]>(rows);
  const [sortColumn, setSortColumn] = useState<{ key: string; direction: 'asc' | 'desc' | 'none' } | null>(null);
  const sortColumnRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setSortedRows(rows);
  }, [rows]);

  const handleSortClick = (key: string) => {
    if (key === sortColumn?.key) {
      if (sortColumn.direction === 'asc') {
        setSortColumn({ key, direction: 'desc' });
      } else if (sortColumn.direction === 'desc') {
        setSortColumn({ key, direction: 'none' });
      } else {
        setSortColumn({ key, direction: 'asc' });
      }
    } else {
      setSortColumn({ key, direction: 'asc' });
    }

    const sorted = [...rows].sort((a, b) => {
      const valA = a[key];
      const valB = b[key];
      if (sortColumn?.numeric) {
        return (valA as number) - (valB as number);
      } else {
        return (valA as string).localeCompare(valB as string, undefined, { sensitivity: 'base' });
      }
    });

    if (sortColumn?.direction === 'desc') {
      sorted.reverse();
    }

    setSortedRows(sorted);
  };

  useEffect(() => {
    if (sortColumnRef.current) {
      sortColumnRef.current.setAttribute('aria-sort', sortColumn ? sortColumn.direction : 'none');
    }
  }, [sortColumn]);

  return (
    <table>
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.key}
              onClick={() => handleSortClick(column.key)}
              ref={sortColumn?.key === column.key ? sortColumnRef : null}
              aria-label={column.label}
            >
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sortedRows.map((row, index) => (
          <tr key={index}>
            {columns.map((column) => (
              <td key={column.key}>{row[column.key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
