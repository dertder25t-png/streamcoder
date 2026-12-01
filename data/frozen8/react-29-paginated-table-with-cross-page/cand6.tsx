import React, { useState, useCallback } from 'react';

export interface PaginatedSelectorTableProps {
  rows: { id: string; name: string }[];
  pageSize: number;
  onSelectionChange: (ids: string[]) => void;
}

export const PaginatedSelectorTable: React.FC<PaginatedSelectorTableProps> = ({ rows, pageSize, onSelectionChange }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const totalPages = Math.ceil(rows.length / pageSize);

  const handlePageChange = useCallback((newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  }, [totalPages]);

  const handleRowSelect = useCallback((id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => new Set(prev).add(id));
    } else {
      setSelectedIds((prev) => new Set(prev).delete(id));
    }
    onSelectionChange(Array.from(selectedIds));
  }, [onSelectionChange]);

  const handleHeaderSelect = useCallback(() => {
    const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const pageRowIds = pageRows.map(row => row.id);
    if (selectedIds.size === pageRowIds.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(pageRowIds));
    }
    onSelectionChange(Array.from(selectedIds));
  }, [currentPage, onSelectionChange, rows]);

  const handleClearAll = useCallback(() => {
    setSelectedIds(new Set());
    onSelectionChange([]);
  }, [onSelectionChange]);

  const currentRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div>
      <table>
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                checked={selectedIds.size === currentRows.length}
                onChange={() => handleHeaderSelect()}
                aria-label="Select page"
              />
            </th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          {currentRows.map(row => (
            <tr key={row.id}>
              <td>
                <input
                  type="checkbox"
                  checked={selectedIds.has(row.id)}
                  onChange={(e) => handleRowSelect(row.id, e.target.checked)}
                  aria-label={`Select ${row.name}`}
                />
              </td>
              <td>{row.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>
        Prev
      </button>
      <span>{currentPage} of {totalPages}</span>
      <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}>
        Next
      </button>
      <button onClick={handleClearAll}>
        Clear all ({selectedIds.size})
      </button>
    </div>
  );
};
