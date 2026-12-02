import React, { useState, useCallback } from 'react';

interface Column {
  key: string;
  label: string;
  numeric?: boolean;
}

interface Row extends Record<string, string | number> {}

const SortableTable = ({ rows, columns }: { rows: Row[]; columns: Column[] }) => {
  const [sortOrder, setSortOrder] = useState<{ [key: string]: 'ascending' | 'descending' | 'none' }>({});

  const handleSort = useCallback((key: string) => {
    setSortOrder((prevOrder) => {
      let newOrder: 'ascending' | 'descending' | 'none' = 'ascending';

      if (prevOrder[key] === 'ascending') {
        newOrder = 'descending';
      } else if (prevOrder[key] === 'descending') {
        newOrder = 'none';
      }

      return {
        ...prevOrder,
        [key]: newOrder,
      };
    });
  }, []);

  const sortedRows = React.useMemo(() => {
    const order = sortOrder;
    const orderKeys = Object.keys(order);

    return rows.slice().sort((a, b) => {
      for (const key of orderKeys) {
        const aValue = a[key];
        const bValue = b[key];
        const isNumeric = columns.find((c) => c.key === key)?.numeric;

        if (isNumeric) {
          const numA = typeof aValue === 'number' ? aValue : parseFloat(aValue.toString());
          const numB = typeof bValue === 'number' ? bValue : parseFloat(bValue.toString());
          const comparison = numA - numB;
          return comparison * (order[key] === 'descending' ? -1 : 1);
        } else {
          const comparison = aValue.toString().localeCompare(bValue.toString(), undefined, { numeric: true });
          return comparison * (order[key] === 'descending' ? -1 : 1);
        }
      }
      return 0;
    });
  }, [rows, sortOrder, columns]);

  return (
    <table>
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.key}
              onClick={() => handleSort(column.key)}
              aria-sort={sortOrder[column.key] || 'none'}
            >
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sortedRows.map((row) => (
          <tr key={row.key}>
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
