import React, { useState, useEffect } from 'react';

export interface SelectAllGroupProps {
  options: { id: string; label: string; disabled?: boolean }[];
  selectedIds: string[];
  onChange: (nextIds: string[]) => void;
}

export const SelectAllGroup: React.FC<SelectAllGroupProps> = ({ options, selectedIds, onChange }) => {
  const [allSelected, setAllSelected] = useState<boolean>(false);
  const [someSelected, setSomeSelected] = useState<boolean>(false);

  useEffect(() => {
    const allEnabledIds = options.filter(option => !option.disabled).map(option => option.id);
    const selectedSet = new Set(selectedIds);
    const allSelectedNow = allEnabledIds.every(id => selectedSet.has(id));
    const someSelectedNow = allEnabledIds.some(id => selectedSet.has(id));

    setAllSelected(allSelectedNow);
    setSomeSelected(someSelectedNow);
  }, [options, selectedIds]);

  const handleAllChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const checked = event.target.checked;
    if (checked) {
      const allEnabledIds = options.filter(option => !option.disabled).map(option => option.id);
      onChange(allEnabledIds);
    } else {
      onChange([]);
    }
  };

  const handleOptionChange = (id: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const checked = event.target.checked;
    const nextIds = checked ? [...selectedIds, id] : selectedIds.filter(selectedId => selectedId !== id);
    onChange(nextIds);
  };

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={allSelected}
          onChange={handleAllChange}
          aria-label="Select all"
        />
        Select all
      </label>
      {options.map(option => (
        <label key={option.id}>
          <input
            type="checkbox"
            checked={selectedIds.includes(option.id)}
            onChange={handleOptionChange(option.id)}
            disabled={option.disabled}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
};
