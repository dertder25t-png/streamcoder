import React, { useState, useMemo, useCallback } from 'react';

interface Row {
  id: string;
  name: string;
}

interface PaginatedSelectorTableProps {
  rows: Row[];
  pageSize: number;
  onSelectionChange: (ids: string[]) => void;
}

const PaginatedSelectorTable: React.FC<PaginatedSelectorTableProps> = ({ rows, pageSize, onSelectionChange }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const totalPages = useMemo(() => Math.ceil(rows.length / pageSize), [rows, pageSize]);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handleSelectRow = useCallback((id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((sid) => sid !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
    onSelectionChange(selectedIds);
  }, [selectedIds, onSelectionChange]);

  const handleSelectPage = useCallback(() => {
    const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const pageIds = pageRows.map((row) => row.id);
    const newSelectedIds = pageIds.filter((id) => !selectedIds.includes(id));
    setSelectedIds([...selectedIds, ...newSelectedIds]);
    onSelectionChange([...selectedIds, ...newSelectedIds]);
  }, [currentPage, rows, selectedIds, onSelectionChange]);

  const handleClearAll = useCallback(() => {
    setSelectedIds([]);
    onSelectionChange([]);
  }, [onSelectionChange]);

  const pageRows = useMemo(() => rows.slice((currentPage - 1) * pageSize, currentPage * pageSize), [rows, currentPage, pageSize]);

  return (
    <div>
      <table>
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                checked={pageRows.every((row) => selectedIds.includes(row.id))}
                onChange={handleSelectPage}
                aria-label={`Select page ${currentPage}`}
              />
            </th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          {pageRows.map((row) => (
            <tr key={row.id}>
              <td>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(row.id)}
                  onChange={() => handleSelectRow(row.id)}
                  aria-label={`Select ${row.name}`}
                />
              </td>
              <td>{row.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
        >
          Prev
        </button>
        <span>Page {currentPage} of {totalPages}</span>
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
        >
          Next
        </button>
      </div>
      <button onClick={handleClearAll} aria-label="Clear all ({selectedIds.length})">
        Clear all ({selectedIds.length})
      </button>
    </div>
  );
};

export { PaginatedSelectorTable };
