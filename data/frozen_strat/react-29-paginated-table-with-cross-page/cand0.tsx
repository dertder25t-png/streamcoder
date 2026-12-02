import React, { useState, useEffect, useRef } from 'react';

interface PaginatedSelectorTableProps {
  rows: { id: string; name: string }[];
  pageSize: number;
  onSelectionChange: (ids: string[]) => void;
}

const PaginatedSelectorTable: React.FC<PaginatedSelectorTableProps> = ({ rows, pageSize, onSelectionChange }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [allSelected, setAllSelected] = useState(false);

  const totalPages = Math.ceil(rows.length / pageSize);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [rows, pageSize, currentPage, totalPages]);

  useEffect(() => {
    const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const pageSelectedIds = pageRows.map(row => row.id).filter(id => selectedIds.includes(id));
    setAllSelected(pageSelectedIds.length === pageRows.length);
  }, [rows, pageSize, currentPage, selectedIds]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handleSelectAll = () => {
    const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const newSelectedIds = allSelected ? [] : pageRows.map(row => row.id);
    setSelectedIds(newSelectedIds);
    onSelectionChange(newSelectedIds);
  };

  const handleSelectRow = (id: string) => {
    const newSelectedIds = selectedIds.includes(id)
      ? selectedIds.filter(selectedId => selectedId !== id)
      : [...selectedIds, id];
    setSelectedIds(newSelectedIds);
    onSelectionChange(newSelectedIds);
  };

  const handleClearAll = () => {
    setSelectedIds([]);
    onSelectionChange([]);
  };

  const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div>
      <div>
        <input
          type="checkbox"
          checked={allSelected}
          onChange={handleSelectAll}
          aria-label={`Select page ${currentPage}`}
        />
        <button onClick={handleClearAll}>Clear all ({selectedIds.length})</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Select</th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          {pageRows.map(row => (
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
        <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>
          Prev
        </button>
        <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}>
          Next
        </button>
      </div>
    </div>
  );
};

export { PaginatedSelectorTable };
