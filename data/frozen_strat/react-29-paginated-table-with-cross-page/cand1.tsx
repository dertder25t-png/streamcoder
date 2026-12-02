import React, { useState, useEffect, useRef } from 'react';

interface Row {
  id: string;
  name: string;
}

interface Props {
  rows: Row[];
  pageSize: number;
  onSelectionChange: (ids: string[]) => void;
}

const PaginatedSelectorTable: React.FC<Props> = ({ rows, pageSize, onSelectionChange }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const rowsRef = useRef<Row[]>(rows);

  useEffect(() => {
    rowsRef.current = rows;
  }, [rows]);

  useEffect(() => {
    // Clamp currentPage to valid range when rows change
    const totalPages = Math.ceil(rows.length / pageSize);
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [rows, pageSize, currentPage]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handleSelectRow = (id: string) => {
    setSelectedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleSelectPage = () => {
    const currentPageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const idsToSelect = currentPageRows.map(row => row.id);
    const newSet = new Set(selectedRows);
    idsToSelect.forEach(id => newSet.add(id));
    setSelectedRows(newSet);
  };

  const handleClearAll = () => {
    setSelectedRows(new Set());
  };

  const renderRows = () => {
    const startIdx = (currentPage - 1) * pageSize;
    const endIdx = startIdx + pageSize;
    const pageRows = rows.slice(startIdx, endIdx);
    return pageRows.map(row => (
      <tr key={row.id}>
        <td>
          <input
            type="checkbox"
            checked={selectedRows.has(row.id)}
            onChange={() => handleSelectRow(row.id)}
            aria-label={`Select ${row.name}`}
          />
        </td>
        <td>{row.name}</td>
      </tr>
    ));
  };

  const totalPages = Math.ceil(rows.length / pageSize);

  return (
    <div>
      <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>
        Prev
      </button>
      <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}>
        Next
      </button>
      <input
        type="checkbox"
        checked={selectedRows.size > 0}
        onChange={handleSelectPage}
        aria-label="Select page"
      />
      <button onClick={handleClearAll}>Clear all ({selectedRows.size})</button>
      <table>
        <tbody>{renderRows()}</tbody>
      </table>
    </div>
  );
};

export { PaginatedSelectorTable };
