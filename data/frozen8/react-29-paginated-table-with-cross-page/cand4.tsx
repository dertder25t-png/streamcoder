import React, { useState, useCallback, useEffect } from 'react';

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
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  useEffect(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageRows = rows.slice(startIndex, endIndex);
    const pageRowIds = pageRows.map(row => row.id);
    const pageSelectedRowIds = pageRowIds.filter(id => selectedRows.has(id));
    setSelectedRows(new Set(pageSelectedRowIds));
  }, [currentPage, rows, pageSize]);

  const handlePageChange = useCallback((newPage: number) => {
    if (newPage >= 1 && newPage <= Math.ceil(rows.length / pageSize)) {
      setCurrentPage(newPage);
    }
  }, [rows, pageSize]);

  const handleRowSelect = useCallback((id: string, checked: boolean) => {
    if (checked) {
      selectedRows.add(id);
    } else {
      selectedRows.delete(id);
    }
    setSelectedRows(new Set(selectedRows));
    onSelectionChange(Array.from(selectedRows));
  }, [selectedRows, onSelectionChange]);

  const handleHeaderSelect = useCallback(() => {
    const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const pageRowIds = pageRows.map(row => row.id);
    const pageSelectedRowIds = Array.from(selectedRows).filter(id => pageRowIds.includes(id));
    if (pageSelectedRowIds.length === pageRowIds.length) {
      pageSelectedRowIds.forEach(id => selectedRows.delete(id));
    } else {
      pageRowIds.forEach(id => selectedRows.add(id));
    }
    setSelectedRows(new Set(selectedRows));
    onSelectionChange(Array.from(selectedRows));
  }, [currentPage, rows, selectedRows, onSelectionChange]);

  const handleClearAll = useCallback(() => {
    setSelectedRows(new Set());
    onSelectionChange([]);
  }, [onSelectionChange]);

  const renderRows = () => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return rows.slice(startIndex, endIndex).map(row => (
      <tr key={row.id}>
        <td>
          <input
            type="checkbox"
            checked={selectedRows.has(row.id)}
            onChange={(e) => handleRowSelect(row.id, e.target.checked)}
            aria-label={`Select ${row.name}`}
          />
        </td>
        <td>{row.name}</td>
      </tr>
    ));
  };

  return (
    <div>
      <table>
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                checked={selectedRows.size === rows.slice((currentPage - 1) * pageSize, currentPage * pageSize).length}
                onChange={handleHeaderSelect}
                aria-label="Select page"
              />
            </th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>{renderRows()}</tbody>
      </table>
      <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>Prev</button>
      <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === Math.ceil(rows.length / pageSize)}>Next</button>
      <button onClick={handleClearAll}>Clear all ({selectedRows.size})</button>
    </div>
  );
};

export { PaginatedSelectorTable };
