import React, { useState, useEffect } from 'react';

// Tricky edge cases:
// - What if options change while some are selected?
// - How to handle disabled options?
// - What if selectedIds is not in sync with the actual selected options?

export const SelectAllGroup = ({ options, selectedIds, onChange }) => {
  const [allSelected, setAllSelected] = useState(false);
  const [someSelected, setSomeSelected] = useState(false);

  useEffect(() => {
    const allEnabledSelected = options.every(option => 
      option.disabled ? true : selectedIds.includes(option.id)
    );
    const someEnabledSelected = options.some(option => 
      !option.disabled && selectedIds.includes(option.id)
    );

    setAllSelected(allEnabledSelected);
    setSomeSelected(someEnabledSelected);
  }, [options, selectedIds]);

  const handleSelectAllChange = (event) => {
    const nextIds = event.target.checked ? options.filter(option => !option.disabled).map(option => option.id) : [];
    onChange(nextIds);
  };

  const handleOptionChange = (event) => {
    const optionId = event.target.value;
    const nextIds = selectedIds.includes(optionId)
      ? selectedIds.filter(id => id !== optionId)
      : [...selectedIds, optionId];
    onChange(nextIds);
  };

  return (
    <div>
      <input
        type="checkbox"
        checked={allSelected}
        indeterminate={someSelected}
        onChange={handleSelectAllChange}
        aria-label="Select all"
      />
      {options.map(option => (
        <label key={option.id}>
          <input
            type="checkbox"
            value={option.id}
            checked={selectedIds.includes(option.id)}
            onChange={handleOptionChange}
            disabled={option.disabled}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
};
