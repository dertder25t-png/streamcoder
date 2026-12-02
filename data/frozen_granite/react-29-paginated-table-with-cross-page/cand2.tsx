import React, { useState, useMemo, ChangeEvent } from 'react';

type Row = {
  id: string;
  name: string;
};

type Props = {
  rows: Row[];
  pageSize: number;
  onSelectionChange: (ids: string[]) => void;
};

export function PaginatedSelectorTable({ rows, pageSize, onSelectionChange }: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  const [selection, setSelection] = useState<string[]>([]);

  const pageCount = Math.ceil(rows.length / pageSize);
  const firstRowIndex = (currentPage - 1) * pageSize;
  const visibleRows = rows.slice(firstRowIndex, firstRowIndex + pageSize);
  const visibleSelected = selection.filter(id => {
    return rows.some(row => row.id === id);
  });

  // Ensure current page does not exceed total pages
  const clampCurrentPage = useMemo(() => {
    const total = Math.ceil(rows.length / pageSize);
    if (currentPage > total) return total;
    return currentPage;
  }, [currentPage, rows, pageSize]);

  const currentSafePage = clampCurrentPage;
  const firstRowIndexSafe = (currentSafePage - 1) * pageSize;
  const visibleRowsSafe = rows.slice(firstRowIndexSafe, firstRowIndexSafe + pageSize);
  const visibleSelectedSafe = selection.filter(id => {
    return rows.some(row => row.id === id);
  });

  // Update page state only when rows/pageSize change affecting page count
  React.useEffect(() => {
    setCurrentPage(currentSafePage);
  }, [rows, pageSize]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleRowToggle = (id: string) => {
    setSelection(prev => {
      const prevSet = new Set(prev);
      if (prevSet.has(id)) {
        prevSet.delete(id);
      } else {
        prevSet.add(id);
      }
      return Array.from(prevSet);
    });
  };

  const handleHeaderToggle = () => {
    // Toggle all visible rows on current page only
    const toggleIds = visibleRowsSafe.map(row => row.id);
    const newSelection = selection.filter(id =>
      !toggleIds.includes(id)
    );
    const toggledIds = toggleIds.filter(id => newSelection.includes(id) === false);
    setSelection(prev => {
      const prevSet = new Set(prev);
      toggledIds.forEach(id => prevSet.delete(id));
      return Array.from(prevSet);
    });
  };

  const clearAll = () => {
    setSelection([]);
  };

  // Ensure selection consistency: only visible rows can be toggled via header?
  // The selection state already holds all selections across pages.
  // Header toggle should only affect visible rows on current page.
  // We adjust selection to remove currently selected invisible rows? No, requirement: header reflects visible only and toggles only visible rows without deselecting others.
  // So when header toggled, we toggle visible rows on current page only.
  // Implementation above.

  const totalSelectedCount = selection.length;

  return (
    <div>
      <div role="toolbar">
        <input
          type="checkbox"
          id={`select-page-${currentPage}`}
          checked={
            visibleSelectedSafe.length === visibleRowsSafe.length &&
            visibleSelectedSafe.length > 0
          }
          onChange={handleHeaderToggle}
          aria-label={`Select page ${currentSafePage}`}
        />
        <label htmlFor={`select-page-${currentPage}`} style={{ display: 'none' }}>
          Select page
        </label>
      </div>

      <table>
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                id={`page-select-header`}
                checked={
                  visibleSelectedSafe.length === visibleRowsSafe.length &&
                  visibleSelectedSafe.length > 0
                }
                aria-label="Select page"
                onChange={handleHeaderToggle}
              />
            </th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          {visibleRowsSafe.map(row => (
            <tr key={row.id}>
              <td>
                <input
                  type="checkbox"
                  id={`row-${row.id}`}
                  checked={selection.includes(row.id)}
                  onChange={(e) => handleRowToggle(row.id)}
                  aria-label={`Select ${row.name}`}
                />
              </td>
              <td>{row.name}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div role="navigation">
        <button
          onClick={() => handlePageChange(currentSafePage - 1)}
          disabled={currentSafePage === 1}
          aria-label="Previous"
        >
          Prev
        </button>
        <span>
          Page {currentSafePage} of {pageCount}
        </span>
        <button
          onClick={() => handlePageChange(currentSafePage + 1)}
          disabled={currentSafePage === pageCount}
          aria-label="Next"
        >
          Next
        </button>
      </div>

      <button
        onClick={clearAll}
        aria-label={`Clear all (${totalSelectedCount})`}
      >
        Clear all ({totalSelectedCount})
      </button>

      {/* Notify parent of full selection */}
      onSelectionChange(selection);
    </div>
  );
}
