import React, { useState, useMemo, useRef } from 'react';

type Row = {
  id: string;
  name: string;
};

type PaginatedSelectorTableProps = {
  rows: Row[];
  pageSize: number;
  onSelectionChange: (ids: string[]) => void;
};

export const PaginatedSelectorTable: React.FC<PaginatedSelectorTableProps> = ({
  rows,
  pageSize,
  onSelectionChange,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const selectionRef = useRef<Set<string>>(new Set());

  // Compute pagination bounds
  const totalPages = Math.ceil(rows.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const pageRows = rows.slice(startIndex, endIndex);

  // Clamp current page if rows shrink
  const clampedCurrentPage = useMemo(
    () => Math.min(currentPage, totalPages),
    [currentPage, totalPages]
  );

  // Use clamped value for rendering
  const effectiveCurrentPage = clampedCurrentPage;
  const effectiveStartIndex = (effectiveCurrentPage - 1) * pageSize;
  const effectiveEndIndex = effectiveStartIndex + pageSize;
  const effectivePageRows = rows.slice(effectiveStartIndex, effectiveEndIndex);

  // Selection logic: selectionRef persists across pages
  const toggleRowSelection = (rowId: string) => {
    selectionRef.current.has(rowId)
      ? selectionRef.current.delete(rowId)
      : selectionRef.current.add(rowId);
  };

  const onPageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const toggleHeaderSelection = () => {
    // Toggle only visible rows on current page
    pageRows.forEach((row) => {
      toggleRowSelection(row.id);
    });
  };

  // Emit all selected IDs across all pages
  const selectedIds = Array.from(selectionRef.current);
  selectedIds.sort(); // consistent ordering

  // Notify parent of selection change
  React.useEffect(() => {
    onSelectionChange(selectedIds);
  }, [selectedIds, onSelectionChange]);

  const handleRowChange = (rowId: string) => {
    toggleRowSelection(rowId);
    onSelectionChange(selectedIds);
  };

  const handleClearAll = () => {
    selectionRef.current.clear();
    onSelectionChange([]);
  };

  const pageCount = totalPages;

  const prevEnabled = effectiveCurrentPage > 1;
  const nextEnabled = effectiveCurrentPage < pageCount;

  return (
    <div className="paginated-selector-table" role="region" aria-label="Selector table">
      {/* Header row with page selector and row checkboxes */}
      <div className="header-row">
        <input
          type="checkbox"
          checked={
            pageRows.some(row => selectionRef.current.has(row.id))
          }
          onChange={toggleHeaderSelection}
          aria-label="Select page"
        />
        <span className="page-info">Page {effectiveCurrentPage} of {pageCount}</span>
        <button
          name="prev"
          onClick={() => onPageChange(effectiveCurrentPage - 1)}
          disabled={!prevEnabled}
          aria-label={prevEnabled ? "Previous page" : undefined}
        >
          Previous
        </button>
        <button
          name="next"
          onClick={() => onPageChange(effectiveCurrentPage + 1)}
          disabled={!nextEnabled}
          aria-label={nextEnabled ? "Next page" : undefined}
        >
          Next
        </button>
      </div>

      {/* Body rows */}
      <table className="selector-table" role="table" aria-colcount={2}>
        <tbody>
          {effectivePageRows.map((row) => {
            const isSelected = selectionRef.current.has(row.id);
            return (
              <tr key={row.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleRowChange(row.id)}
                    aria-label={`Select ${row.name}`}
                  />
                </td>
                <td>{row.name}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Clear all footer */}
      <div className="footer-row">
        <button
          name={`Clear all (${selectedIds.length})`}
          onClick={handleClearAll}
          aria-label={`Clear all (${selectedIds.length})`}
        >
          Clear all ({selectedIds.length})
        </button>
      </div>
    </div>
  );
};
