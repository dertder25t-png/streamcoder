import React, { useState, useMemo, ChangeEvent, MouseEvent } from 'react';

type Row = {
  id: string;
  name: string;
};

interface PaginatedSelectorTableProps {
  rows: Row[];
  pageSize: number;
  onSelectionChange: (ids: string[]) => void;
}

export function PaginatedSelectorTable({ rows, pageSize, onSelectionChange }: PaginatedSelectorTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const pageCount = Math.ceil(rows.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const visibleRows = rows.slice(startIndex, startIndex + pageSize);

  // Ensure current page does not exceed total pages (clamp on shrink)
  const clampedCurrentPage = Math.min(currentPage, pageCount);
  const effectiveCurrentPage = clampedCurrentPage;
  const effectiveStartIndex = (effectiveCurrentPage - 1) * pageSize;
  const effectiveVisibleRows = rows.slice(effectiveStartIndex, effectiveStartIndex + pageSize);

  // Selections are stored globally across pages
  const globalSelectedIds = selectedIds;

  // Header checkbox state reflects only current page selections
  const currentPageSelectedIds = globalSelectedIds.filter(id =>
    effectiveVisibleRows.some(row => row.id === id)
  );
  const isCheckedHeader = currentPageSelectedIds.length === effectiveVisibleRows.length;

  const handleRowCheckboxChange = (id: string, isChecked: boolean) => {
    if (isChecked) {
      setSelectedIds(prev => {
        if (prev.includes(id)) return prev;
        return [...prev, id];
      });
    } else {
      setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
    }
    onSelectionChange(globalSelectedIds);
  };

  const handleHeaderCheckboxChange = () => {
    const allCurrentPageIds = effectiveVisibleRows.map(row => row.id);
    const newGlobalSelectedIds = isCheckedHeader
      ? globalSelectedIds.concat(allCurrentPageIds)
      : globalSelectedIds.filter(id => !allCurrentPageIds.includes(id));
    setSelectedIds(newGlobalSelectedIds);
    onSelectionChange(newGlobalSelectedIds);
  };

  const handleClearAll = () => {
    setSelectedIds([]);
    onSelectionChange([]);
  };

  const handlePrevPage = () => {
    if (effectiveCurrentPage > 1) {
      setCurrentPage(prev => Math.max(1, prev - 1));
    }
  };

  const handleNextPage = () => {
    if (effectiveCurrentPage < pageCount) {
      setCurrentPage(prev => Math.min(pageCount, prev + 1));
    }
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    onSelectionChange(globalSelectedIds);
  };

  // Recalculate effective page data after state change
  React.useEffect(() => {
    // No need to recalculate effect deps here; setCurrentPage already triggers re-render
  }, [currentPage, rows, pageSize]);

  const clearCount = globalSelectedIds.length;

  return (
    <div className="paginated-selector-table">
      <div className="table-header">
        <input
          type="checkbox"
          id={`header-select-${currentPage}`}
          name="Select page"
          checked={isCheckedHeader}
          onChange={handleHeaderCheckboxChange}
        />
        <label htmlFor={`header-select-${currentPage}`}></label>
      </div>

      <table>
        <thead>
          <tr>
            <th></th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          {effectiveVisibleRows.map(row => (
            <tr key={row.id}>
              <td>
                <input
                  type="checkbox"
                  id={`row-select-${row.id}`}
                  name={`Select ${row.name}`}
                  onChange={(e) =>
                    handleRowCheckboxChange(row.id, e.target.checked)
                  }
                />
                <label htmlFor={`row-select-${row.id}`}>{row.name}</label>
              </td>
              <td>{row.name}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pagination">
        <button
          name="prev"
          onClick={handlePrevPage}
          disabled={effectiveCurrentPage === 1}
        >
          Previous
        </button>
        <span>Page {effectiveCurrentPage} of {pageCount}</span>
        <button
          name="next"
          onClick={handleNextPage}
          disabled={effectiveCurrentPage === pageCount}
        >
          Next
        </button>
      </div>

      <div className="clear-action">
        <button
          name={`Clear all (${clearCount})`}
          onClick={handleClearAll}
        >
          Clear all ({clearCount})
        </button>
      </div>
    </div>
  );
}
