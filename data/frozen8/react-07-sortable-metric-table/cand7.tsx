import React, { useState, useEffect } from 'react';

interface Column {
  key: string;
  label: string;
  numeric?: boolean;
}

interface Row extends Record<string, string | number> {}

interface TableState {
  sortedRows: Row[];
  sortKey: string | null;
  sortDirection: 'ascending' | 'descending' | 'none';
}

const SortableTable = ({ rows, columns }: { rows: Row[]; columns: Column[] }) => {
  const [tableState, setTableState] = useState<TableState>({
    sortedRows: rows,
    sortKey: null,
    sortDirection: 'ascending',
  });

  useEffect(() => {
    setTableState((prev) => ({
      ...prev,
      sortedRows: rows,
      sortKey: null,
      sortDirection: 'ascending',
    }));
  }, [rows]);

  const handleHeaderClick = (key: string) => {
    if (key === tableState.sortKey) {
      setTableState((prev) => ({
        ...prev,
        sortDirection:
          prev.sortDirection === 'ascending' ? 'descending' : 'none',
      }));
    } else {
      setTableState((prev) => ({
        ...prev,
        sortKey: key,
        sortDirection: 'ascending',
      }));
    }
  };

  const sortedRows = tableState.sortedRows.slice().sort((a, b) => {
    const valueA = a[tableState.sortKey!];
    const valueB = b[tableState.sortKey!];
    if (tableState.sortKey! in columns && columns[tableState.sortKey!].numeric) {
      return (valueA as number) - (valueB as number);
    } else {
      return (valueA as string).localeCompare(valueB as string);
    }
  });

  if (tableState.sortDirection === 'descending') {
    sortedRows.reverse();
  }

  return (
    <table>
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.key}
              onClick={() => handleHeaderClick(column.key)}
              aria-sort={
                column.key === tableState.sortKey
                  ? tableState.sortDirection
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
            {columns.map((column) => (
              <td key={column.key}>{String(row[column.key])}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export { SortableTable };
