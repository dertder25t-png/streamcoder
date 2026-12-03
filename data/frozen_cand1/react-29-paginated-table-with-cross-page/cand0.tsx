import React, { useState, useEffect, useRef } from 'react';

// Tricky edge cases:
// - What if rows prop changes while a page is selected?
// - How to handle selection state when navigating between pages?
// - What if the current page exceeds the new total page count?
// - How to ensure the header checkbox only toggles the visible rows on the current page?

interface PaginatedSelectorTableProps {
  rows: { id: string; name: string }[];
  pageSize: number;
  onSelectionChange: (ids: string[]) => void;
}

const PaginatedSelectorTable: React.FC<PaginatedSelectorTableProps> = ({ rows, pageSize, onSelectionChange }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [allSelected, setAllSelected] = useState(false);

  const rowsRef = useRef<{ id: string; name: string }[]>(rows);

  useEffect(() => {
    rowsRef.current = rows;
  }, [rows]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, rows]);

  const totalPages = Math.ceil(rows.length / pageSize);

  const handleRowSelection = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleHeaderSelection = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
      setSelectedIds(pageRows.map((row) => row.id));
    }
    setAllSelected(!allSelected);
  };

  const handlePageChange = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && currentPage > 1) {
      setCurrentPage(currentPage - 1);
    } else if (direction === 'next' && currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleClearAll = () => {
    setSelectedIds([]);
    onSelectionChange([]);
  };

  const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div>
      <table>
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                checked={allSelected}
                onChange={handleHeaderSelection}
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
                  onChange={() => handleRowSelection(row.id)}
                  aria-label={`Select ${row.name}`}
                />
              </td>
              <td>{row.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        <button onClick={() => handlePageChange('prev')} disabled={currentPage === 1}>
          Prev
        </button>
        <button onClick={() => handlePageChange('next')} disabled={currentPage === totalPages}>
          Next
        </button>
      </div>
      <button onClick={handleClearAll}>Clear all ({selectedIds.length})</button>
    </div>
  );
};

export { PaginatedSelectorTable };
