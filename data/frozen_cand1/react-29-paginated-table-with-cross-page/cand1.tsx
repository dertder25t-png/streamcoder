import React, { useState, useEffect, useCallback } from 'react';

interface PaginatedSelectorTableProps {
  rows: { id: string; name: string }[];
  pageSize: number;
  onSelectionChange?: (ids: string[]) => void;
}

const PaginatedSelectorTable: React.FC<PaginatedSelectorTableProps> = ({
  rows,
  pageSize,
  onSelectionChange,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    if (currentPage > Math.ceil(rows.length / pageSize)) {
      setCurrentPage(Math.ceil(rows.length / pageSize) || 1);
    }
  }, [rows, pageSize, currentPage]);

  const handleRowSelectionChange = useCallback(
    (id: string, isChecked: boolean) => {
      if (isChecked) {
        setSelectedIds((prev) => [...prev, id]);
      } else {
        setSelectedIds((prev) => prev.filter((i) => i !== id));
      }
      onSelectionChange?.(selectedIds);
    },
    [selectedIds, onSelectionChange]
  );

  const handlePageChange = useCallback(
    (newPage: number) => {
      setCurrentPage(newPage);
    },
    [currentPage]
  );

  const handleClearAll = useCallback(() => {
    setSelectedIds([]);
    onSelectionChange?.([]);
  }, [onSelectionChange]);

  const visibleRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div>
      <table>
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                checked={visibleRows.every((row) => selectedIds.includes(row.id))}
                onChange={(e) =>
                  setVisibleRows((prev) =>
                    prev.map((row) => ({
                      ...row,
                      selected: e.target.checked,
                    }))
                  )
                }
              />
            </th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((row) => (
            <tr key={row.id}>
              <td>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(row.id)}
                  onChange={(e) => handleRowSelectionChange(row.id, e.target.checked)}
                  aria-label={`Select ${row.name}`}
                />
              </td>
              <td>{row.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        Prev
      </button>
      <button
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === Math.ceil(rows.length / pageSize)}
      >
        Next
      </button>
      <button onClick={handleClearAll}>Clear all ({selectedIds.length})</button>
    </div>
  );
};

export { PaginatedSelectorTable };
