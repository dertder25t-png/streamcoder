import React, { useState, useCallback, useEffect } from 'react';

interface PaginatedSelectorTableProps {
  rows: { id: string; name: string }[];
  pageSize: number;
  onSelectionChange: (ids: string[]) => void;
}

const PaginatedSelectorTable: React.FC<PaginatedSelectorTableProps> = ({ rows, pageSize, onSelectionChange }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const currentPageRows = rows.slice(startIndex, endIndex);
    const newSelectedIds = currentPageRows.filter(row => selectedIds.includes(row.id)).map(row => row.id);
    setSelectedIds(newSelectedIds);
  }, [currentPage, rows, pageSize]);

  const handlePageChange = useCallback((newPage: number) => {
    setCurrentPage(newPage);
  }, []);

  const handleSelectPage = useCallback(() => {
    if (selectedIds.length === pageSize) {
      setSelectedIds([]);
    } else {
      const startIndex = (currentPage - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const currentRowIds = rows.slice(startIndex, endIndex).map(row => row.id);
      setSelectedIds(currentRowIds);
    }
  }, [currentPage, rows, selectedIds, pageSize]);

  const handleSelectRow = useCallback((rowId: string) => {
    if (selectedIds.includes(rowId)) {
      setSelectedIds(selectedIds.filter(id => id !== rowId));
    } else {
      setSelectedIds([...selectedIds, rowId]);
    }
    onSelectionChange(selectedIds);
  }, [selectedIds, onSelectionChange]);

  const handleClearAll = useCallback(() => {
    setSelectedIds([]);
    onSelectionChange([]);
  }, [onSelectionChange]);

  const totalPages = Math.ceil(rows.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentPageRows = rows.slice(startIndex, endIndex);

  return (
    <div>
      <table>
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                checked={selectedIds.length === pageSize}
                onChange={handleSelectPage}
                aria-label="Select page"
              />
            </th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          {currentPageRows.map(row => (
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
        {currentPage > 1 && (
          <button onClick={() => handlePageChange(currentPage - 1)} aria-label="Previous">
            Prev
          </button>
        )}
        {currentPage < totalPages && (
          <button onClick={() => handlePageChange(currentPage + 1)} aria-label="Next">
            Next
          </button>
        )}
        <button onClick={handleClearAll} aria-label="Clear all ({selectedIds.length})">
          Clear all ({selectedIds.length})
        </button>
      </div>
    </div>
  );
};

export { PaginatedSelectorTable };
