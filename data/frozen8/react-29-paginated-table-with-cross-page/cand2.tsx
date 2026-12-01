import React, { useState, useCallback } from 'react';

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

  const totalPages = Math.ceil(rows.length / pageSize);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handleSelectAllPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
      setSelectedIds((prev) => [...new Set([...prev, ...pageRows.map((row) => row.id)])]);
    } else {
      const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
      setSelectedIds((prev) => prev.filter((id) => !pageRows.find((row) => row.id === id)));
    }
  };

  const handleSelectRow = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((i) => i !== id);
      } else {
        return [...new Set([...prev, id])];
      }
    });
  };

  const handleClearAll = () => {
    setSelectedIds([]);
  };

  return (
    <div>
      <div>
        <input
          type="checkbox"
          checked={selectedIds.length === rows.length}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedIds(rows.map((row) => row.id));
            } else {
              setSelectedIds([]);
            }
          }}
          aria-label="Select all rows"
        />
        <button
          onClick={(e) => handleClearAll()}
          aria-label={`Clear all (${selectedIds.length})`}
        >
          Clear all ({selectedIds.length})
        </button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Select</th>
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
          onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          aria-label="Previous"
        >
          Prev
        </button>
        <button
          onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          aria-label="Next"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export { PaginatedSelectorTable };
