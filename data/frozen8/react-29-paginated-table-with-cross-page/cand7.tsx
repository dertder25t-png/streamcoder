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
    const newSelectedIds = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize).reduce((acc, row) => {
      if (selectedIds.includes(row.id)) {
        acc.push(row.id);
      }
      return acc;
    }, [] as string[]);
    setSelectedIds(newSelectedIds);
  }, [currentPage, rows, selectedIds]);

  useEffect(() => {
    onSelectionChange(selectedIds);
  }, [selectedIds, onSelectionChange]);

  const totalPages = Math.ceil(rows.length / pageSize);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleSelectAll = () => {
    const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const newSelectedIds = pageRows.reduce((acc, row) => {
      if (!selectedIds.includes(row.id)) {
        acc.push(row.id);
      }
      return acc;
    }, [...selectedIds] as string[]);
    setSelectedIds(newSelectedIds);
  };

  const handleClearAll = () => {
    setSelectedIds([]);
  };

  const handleRowSelectionChange = (rowId: string) => {
    if (selectedIds.includes(rowId)) {
      setSelectedIds(selectedIds.filter(id => id !== rowId));
    } else {
      setSelectedIds([...selectedIds, rowId]);
    }
  };

  return (
    <div>
      <div>
        <input
          type="checkbox"
          checked={selectedIds.length === rows.length}
          onChange={handleSelectAll}
          aria-label="Select page"
        />
        {rows.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((row, index) => (
          <div key={row.id}>
            <input
              type="checkbox"
              checked={selectedIds.includes(row.id)}
              onChange={() => handleRowSelectionChange(row.id)}
              aria-label={`Select ${row.name}`}
            />
            {row.name}
          </div>
        ))}
      </div>
      <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous">
        Prev
      </button>
      <span>{currentPage} of {totalPages}</span>
      <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Next">
        Next
      </button>
      <button onClick={handleClearAll} aria-label={`Clear all (${selectedIds.length})`}>
        Clear all ({selectedIds.length})
      </button>
    </div>
  );
};

export { PaginatedSelectorTable };
