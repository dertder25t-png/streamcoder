import React, { useState, useEffect, useRef } from 'react';

interface Column {
  key: string;
  label: string;
  numeric?: boolean;
}

interface Row {
  [key: string]: string | number;
}

interface SortState {
  key: string | null;
  direction: 'ascending' | 'descending' | 'none';
}

const SortableTable: React.FC<{ rows: Row[]; columns: Column[] }> = ({ rows, columns }) => {
  const [sortState, setSortState] = useState<SortState>({ key: null, direction: 'none' });
  const [sortedRows, setSortedRows] = useState<Row[]>(rows);
  const sortRef = useRef<SortState>({ ...sortState });

  useEffect(() => {
    sortRef.current = { ...sortState };
  }, [sortState]);

  const handleSort = (key: string) => {
    const { current: sort } = sortRef;
    let direction: 'ascending' | 'descending' | 'none' = 'ascending';

    if (sort.key === key) {
      direction = sort.direction === 'ascending' ? 'descending' : 'none';
    }

    const sorted = [...rows].sort((a, b) => {
      const valueA = a[key];
      const valueB = b[key];

      if (sort.numeric && typeof valueA === 'number' && typeof valueB === 'number') {
        return direction === 'ascending' ? valueA - valueB : valueB - valueA;
      }

      return direction === 'ascending' ? valueA.localeCompare(valueB) : valueB.localeCompare(valueA);
    });

    setSortedRows(sorted);
    setSortState({ key, direction });
  };

  return (
    <table>
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.key}
              onClick={() => handleSort(column.key)}
              aria-sort={sortState.key === column.key ? sortState.direction : 'none'}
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

export { SortableTable };
