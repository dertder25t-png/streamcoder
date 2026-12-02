import React, { useState, useEffect } from 'react';

interface PaginatedSelectorTableProps {
  rows: { id: string; name: string }[];
  pageSize: number;
  onSelectionChange: (ids: string[]) => void;
}

const PaginatedSelectorTable: React.FC<PaginatedSelectorTableProps> = ({
  rows,
  pageSize,
  onSelectionChange,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageRows = rows.slice(startIndex, endIndex);
    const pageSelectedIds = pageRows.filter(row => selectedIds.includes(row.id)).map(row => row.id);
    setSelectedIds(pageSelectedIds);
  }, [rows, currentPage, pageSize]);

  useEffect(() => {
    onSelectionChange(selectedIds);
  }, [selectedIds, onSelectionChange]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= Math.ceil(rows.length / pageSize)) {
      setCurrentPage(newPage);
    }
  };

  const handleSelectAllPage = () => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageRows = rows.slice(startIndex, endIndex);
    const pageSelectedIds = pageRows.map(row => row.id);
    setSelectedIds(pageSelectedIds);
  };

  const handleSelectRow = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(selectedId => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleClearAll = () => {
    setSelectedIds([]);
  };

  const currentPageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div>
      <table>
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                checked={selectedIds.length === currentPageRows.length}
                onChange={handleSelectAllPage}
                aria-label={`Select page ${currentPage}`}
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
      <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous">
        Prev
      </button>
      <span>{currentPage}</span>
      <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === Math.ceil(rows.length / pageSize)} aria-label="Next">
        Next
      </button>
      <button onClick={handleClearAll} aria-label={`Clear all (${selectedIds.length})`}>
        Clear all ({selectedIds.length})
      </button>
    </div>
  );
};

export { PaginatedSelectorTable };
