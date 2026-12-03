import React, { useState, useCallback, useMemo } from 'react';

interface PaginatedSelectorTableProps {
  rows: { id: string; name: string }[];
  pageSize: number;
  onSelectionChange: (ids: string[]) => void;
}

const PaginatedSelectorTable: React.FC<PaginatedSelectorTableProps> = ({ rows, pageSize, onSelectionChange }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const totalPages = useMemo(() => Math.ceil(rows.length / pageSize), [rows, pageSize]);

  const handleRowSelect = useCallback((id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
    }
    onSelectionChange(selectedIds);
  }, [selectedIds, onSelectionChange]);

  const handlePageChange = useCallback((newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  }, [totalPages]);

  const handleClearAll = useCallback(() => {
    setSelectedIds([]);
    onSelectionChange([]);
  }, [onSelectionChange]);

  const handleHeaderSelect = useCallback((checked: boolean) => {
    const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const pageRowIds = pageRows.map((row) => row.id);

    if (checked) {
      setSelectedIds([...selectedIds, ...pageRowIds]);
    } else {
      setSelectedIds(selectedIds.filter((id) => !pageRowIds.includes(id)));
    }
    onSelectionChange(selectedIds);
  }, [selectedIds, rows, currentPage, pageSize, onSelectionChange]);

  // Edge cases:
  // - If rows shrink and current page exceeds total pages, clamp current page to last valid page.
  // - Ensure header checkbox reflects and toggles only visible rows without deselecting others.
  // - Ensure clear button resets all selections and triggers onSelectionChange with an empty array.

  return (
    <div>
      <table>
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                checked={selectedIds.length > 0}
                onChange={(e) => handleHeaderSelect(e.target.checked)}
                aria-label="Select page"
              />
            </th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          {rows.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((row) => (
            <tr key={row.id}>
              <td>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(row.id)}
                  onChange={(e) => handleRowSelect(row.id, e.target.checked)}
                  aria-label={`Select ${row.name}`}
                />
              </td>
              <td>{row.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>
          Prev
        </button>
        <span>Page {currentPage} of {totalPages}</span>
        <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}>
          Next
        </button>
      </div>
      <button onClick={handleClearAll}>Clear all ({selectedIds.length})</button>
    </div>
  );
};

export { PaginatedSelectorTable };
