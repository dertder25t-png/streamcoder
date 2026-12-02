import React, { useState, useEffect, useMemo } from 'react';

type Row = { id: string; name: string };

interface PaginatedSelectorTableProps {
  rows: Row[];
  pageSize: number;
  onSelectionChange: (ids: string[]) => void;
}

export function PaginatedSelectorTable({ rows, pageSize, onSelectionChange }: PaginatedSelectorTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSelections, setPageSelections] = useState<Record<number, Set<string>>>({}); // page -> set of ids

  // Clamp current page when rows/pageSize change
  useEffect(() => {
    const maxPage = Math.ceil(rows.length / pageSize) || 1;
    if (currentPage > maxPage) {
      setCurrentPage(maxPage);
    }
  }, [rows, pageSize, currentPage]);

  const totalPages = Math.ceil(rows.length / pageSize) || 1;

  // Compute visible slice for current page
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const visibleRows = rows.slice(startIndex, endIndex);

  // Get selection set for current page (default empty)
  const currentSelection = pageSelections[currentPage] ?? new Set<string>();

  // Header checkbox reflects whether all visible rows are selected on current page
  const headerChecked = useMemo(() => {
    return Array.from(currentSelection).length === visibleRows.length;
  }, [currentSelection, visibleRows]);

  // Toggle a row's selection on current page
  const toggleRow = (id: string) => {
    const newSet = new Set(currentSelection);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setPageSelections(prev => ({
      ...prev,
      [currentPage]: newSet,
    }));
  };

  // Toggle all visible rows on current page (header action)
  const toggleAllPage = () => {
    const allIds = Array.from(currentSelection);
    const allSelected = allIds.length === visibleRows.length;
    const newSet = allSelected ? new Set(currentSelection) : new Set();
    if (allSelected) {
      // deselect all visible rows
      visibleRows.forEach(r => newSet.delete(r.id));
    } else {
      // select all visible rows
      visibleRows.forEach(r => newSet.add(r.id));
    }
    setPageSelections(prev => ({
      ...prev,
      [currentPage]: newSet,
    }));
  };

  // Re-evaluate total selection across all pages after any change
  useEffect(() => {
    const totalIds: string[] = [];
    for (let p = 1; p <= totalPages; p++) {
      const ids = pageSelections[p] ?? new Set<string>();
      ids.forEach(id => totalIds.push(id));
    }
    onSelectionChange(totalIds);
  }, [pageSelections, totalPages, onSelectionChange]);

  // Pagination controls
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handlePrev = () => goToPage(currentPage - 1);
  const handleNext = () => goToPage(currentPage + 1);

  // Clear selection on all pages
  const clearAll = () => {
    setPageSelections(prev => {
      const newPageSelections: Record<number, Set<string>> = {};
      for (let p = 1; p <= totalPages; p++) {
        newPageSelections[p] = new Set<string>();
      }
      return newPageSelections;
    });
    // useEffect will call onSelectionChange([]) after state update
  };

  return (
    <div>
      <input
        type="checkbox"
        id={`select-page-${currentPage}`}
        name="Select page"
        checked={headerChecked}
        onChange={toggleAllPage}
      />
      <label htmlFor={`select-page-${currentPage}`}>Select page</label>

      {visibleRows.map(row => (
        <div key={row.id} style={{ margin: '0.5rem 0' }}>
          <input
            type="checkbox"
            id={`select-row-${row.id}`}
            name={`Select ${row.name}`}
            onChange={() => toggleRow(row.id)}
          />
          <span>{row.name}</span>
        </div>
      ))}

      <div style={{ marginTop: '1rem' }}>
        <button onClick={handlePrev} disabled={currentPage === 1}>
          Previous
        </button>
        <span>Page {currentPage} of {totalPages}</span>
        <button onClick={handleNext} disabled={currentPage === totalPages}>
          Next
        </button>
      </div>

      <button
        onClick={clearAll}
        name={`Clear all (${Array.from(pageSelections[currentPage] ?? new Set()).length})`}
      >
        Clear all ({Array.from(pageSelections[currentPage] ?? new Set()).length})
      </button>
    </div>
  );
}
