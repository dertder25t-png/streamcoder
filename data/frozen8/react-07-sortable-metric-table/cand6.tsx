import React, { useState, useRef, useCallback } from 'react';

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
  const headerRef = useRef<{ [key: string]: HTMLHeadingElement | null }>({});

  const handleSort = useCallback((key: string) => {
    let newDirection: 'ascending' | 'descending' | 'none';
    if (sortState.key === key) {
      switch (sortState.direction) {
        case 'ascending':
          newDirection = 'descending';
          break;
        case 'descending':
          newDirection = 'none';
          break;
        case 'none':
          newDirection = 'ascending';
          break;
        default:
          newDirection = 'none';
      }
    } else {
      newDirection = 'ascending';
    }

    setSortState({ key, direction: newDirection });
  }, [sortState.key, sortState.direction]);

  const sortedRows = rows.slice().sort((a, b) => {
    const aValue = a[sortState.key as string];
    const bValue = b[sortState.key as string];
    if (sortState.numeric && typeof aValue === 'number' && typeof bValue === 'number') {
      return sortState.direction === 'ascending' ? aValue - bValue : bValue - aValue;
    } else {
      return sortState.direction === 'ascending' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
    }
  });

  return (
    <table>
      <thead>
        <tr>
          {columns.map(column => (
            <th
              key={column.key}
              ref={el => (headerRef.current[column.key] = el)}
              onClick={() => handleSort(column.key)}
              aria-sort={
                sortState.key === column.key
                  ? sortState.direction === 'ascending'
                    ? 'ascending'
                    : sortState.direction === 'descending'
                    ? 'descending'
                    : 'none'
                  : 'none'
              }
            >
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sortedRows.map((row, index) => (
          <tr key={index}>
            {columns.map(column => (
              <td key={column.key}>{row[column.key].toString()}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export { SortableTable };
