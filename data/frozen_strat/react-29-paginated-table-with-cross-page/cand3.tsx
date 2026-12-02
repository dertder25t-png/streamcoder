import React, { useState, useCallback, useMemo } from 'react';

type Row = { id: string; name: string };

interface PaginatedSelectorTableProps {
  rows: Row[];
  pageSize: number;
  onSelectionChange: (ids: string[]) => void;
}

const PaginatedSelectorTable: React.FC<PaginatedSelectorTableProps> = ({ rows, pageSize, onSelectionChange }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const pageCount = useMemo(() => Math.ceil(rows.length / pageSize), [rows, pageSize]);
  const pageRows = useMemo(() => rows.slice((currentPage - 1) * pageSize, currentPage * pageSize), [rows, currentPage, pageSize]);

  const handleRowSelectionChange = useCallback((id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...new Set([...prev, id])]);
    } else {
      setSelectedIds((prev) => prev.filter((sid) => sid !== id));
    }
  }, []);

  const handleHeaderSelectionChange = useCallback((checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...new Set([...prev, ...pageRows.map((row) => row.id)])]);
    } else {
      setSelectedIds((prev) => prev.filter((sid) => !pageRows.some((row) => row.id === sid)));
    }
  }, [pageRows]);

  const handlePageChange = useCallback((direction: 'prev' | 'next') => {
    if (direction === 'prev' && currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    } else if (direction === 'next' && currentPage < pageCount) {
      setCurrentPage((prev) => prev + 1);
    }
  }, [currentPage, pageCount]);

  const handleClearAll = useCallback(() => {
    setSelectedIds([]);
  }, []);

  useEffect(() => {
    onSelectionChange(selectedIds);
  }, [selectedIds, onSelectionChange]);

  useEffect(() => {
    if (currentPage > pageCount && pageCount > 0) {
      setCurrentPage(pageCount);
    }
  }, [currentPage, pageCount]);

  return (
    <div>
      <table>
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                checked={pageRows.every((row) => selectedIds.includes(row.id))}
                onChange={(e) => handleHeaderSelectionChange(e.target.checked)}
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
                  onChange={(e) => handleRowSelectionChange(row.id, e.target.checked)}
                  aria-label={`Select ${row.name}`}
                />
              </td>
              <td>{row.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        <button onClick={() => handlePageChange('prev')} disabled={currentPage === 1}>Prev</button>
        <button onClick={() => handlePageChange('next')} disabled={currentPage === pageCount}>Next</button>
      </div>
      <button onClick={handleClearAll}>Clear all ({selectedIds.length})</button>
    </div>
  );
};

export { PaginatedSelectorTable };
