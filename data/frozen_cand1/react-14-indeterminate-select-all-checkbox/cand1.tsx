import React, { useState, useEffect } from 'react';

export const SelectAllGroup = ({ options, selectedIds, onChange }: {
  options: { id: string; label: string; disabled?: boolean }[];
  selectedIds: string[];
  onChange: (nextIds: string[]) => void;
}) => {
  const [allSelected, setAllSelected] = useState(false);
  const [indeterminate, setIndeterminate] = useState(false);

  useEffect(() => {
    const allEnabled = options.filter(option => !option.disabled);
    const allEnabledIds = allEnabled.map(option => option.id);
    const areAllSelected = allEnabledIds.every(id => selectedIds.includes(id));
    const areSomeSelected = selectedIds.some(id => allEnabledIds.includes(id));

    setAllSelected(areAllSelected);
    setIndeterminate(areSomeSelected && !areAllSelected);
  }, [options, selectedIds]);

  const handleSelectAllChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextIds = event.target.checked
      ? options.filter(option => !option.disabled).map(option => option.id)
      : [];
    onChange(nextIds);
  };

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={allSelected}
          onChange={handleSelectAllChange}
          indeterminate={indeterminate}
          aria-label="Select all"
        />
        Select all
      </label>
      {options.map(option => (
        <div key={option.id}>
          <label>
            <input
              type="checkbox"
              checked={selectedIds.includes(option.id)}
              onChange={(event) => {
                const newIds = [...selectedIds];
                if (event.target.checked) {
                  newIds.push(option.id);
                } else {
                  newIds = newIds.filter(id => id !== option.id);
                }
                onChange(newIds);
              }}
              disabled={option.disabled}
            />
            {option.label}
          </label>
        </div>
      ))}
    </div>
  );
};
