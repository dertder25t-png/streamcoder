import React, { useState } from 'react';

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
  order: 'ascending' | 'descending' | 'none';
}

const SortableTable = ({ rows, columns }: { rows: Row[]; columns: Column[] }) => {
  const [sortState, setSortState] = useState<SortState>({ key: null, order: 'none' });

  const handleSort = (key: string) => {
    if (sortState.key === key) {
      setSortState(prevState => ({
        key,
        order: prevState.order === 'ascending' ? 'descending' : 'none'
      }));
    } else {
      setSortState({ key, order: 'ascending' });
    }
  };

  const sortedRows = [...rows].sort((a, b) => {
    const aValue = a[sortState.key as string];
    const bValue = b[sortState.key as string];
    if (sortState.numeric && (typeof aValue === 'number' && typeof bValue === 'number')) {
      return aValue - bValue;
    } else {
      return aValue.toString().localeCompare(bValue.toString(), undefined, { numeric: sortState.numeric });
    }
  });

  if (sortState.order !== 'none') {
    sortedRows.reverse();
  }

  return (
    <table>
      <thead>
        <tr>
          {columns.map(column => (
            <th
              key={column.key}
              onClick={() => handleSort(column.key)}
              aria-sort={
                sortState.key === column.key
                  ? sortState.order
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
              <td key={column.key}>
                {row[column.key].toString()}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export { SortableTable };
