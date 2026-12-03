import React, { useState, useEffect } from 'react';

// Trickiest edge cases:
// - What if rows prop changes mid-pagination?
// - What if pageSize is 0 or negative?
// - What if onSelectionChange is not a function?
// - What if the current page exceeds the new total page count on rows change?

interface PaginatedSelectorTableProps {
  rows: { id: string; name: string }[];
  pageSize: number;
  onSelectionChange: (ids: string[]) => void;
}

export function PaginatedSelectorTable({
  rows,
  pageSize,
  onSelectionChange,
}: PaginatedSelectorTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [rows, pageSize, currentPage]);

  const totalPages = Math.ceil(rows.length / pageSize);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handleSelectionChange = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((i) => i !== id));
    }
    onSelectionChange(selectedIds);
  };

  const handleSelectPage = () => {
    const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const pageIds = pageRows.map((row) => row.id);
    setSelectedIds((prev) => [...prev, ...pageIds.filter((id) => !prev.includes(id))]);
    onSelectionChange([...selectedIds, ...pageIds.filter((id) => !selectedIds.includes(id))]);
  };

  const handleClearAll = () => {
    setSelectedIds([]);
    onSelectionChange([]);
  };

  const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={pageRows.every((row) => selectedIds.includes(row.id))}
          onChange={(e) => handleSelectPage()}
          aria-label="Select page"
        />
        Select page
      </label>
      <table>
        <thead>
          <tr>
            <th>Select</th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          {pageRows.map((row) => (
            <tr key={row.id}>
              <td>
                <label>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(row.id)}
                    onChange={(e) => handleSelectionChange(row.id, e.target.checked)}
                    aria-label={`Select ${row.name}`}
                  />
                </label>
              </td>
              <td>{row.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={() => handlePageChange(Math.max(1, currentPage - 1))} disabled={currentPage === 1}>
        Prev
      </button>
      <button onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages}>
        Next
      </button>
      <button onClick={handleClearAll}>Clear all ({selectedIds.length})</button>
    </div>
  );
}
