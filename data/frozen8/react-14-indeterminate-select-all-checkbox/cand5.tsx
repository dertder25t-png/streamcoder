import React, { useState } from 'react';

interface Option {
  id: string;
  label: string;
  disabled?: boolean;
}

interface SelectAllGroupProps {
  options: Option[];
  selectedIds: string[];
  onChange: (nextIds: string[]) => void;
}

const SelectAllGroup: React.FC<SelectAllGroupProps> = ({ options, selectedIds, onChange }) => {
  const [allSelected, setAllSelected] = useState<boolean>(false);

  const toggleAll = () => {
    const allEnabledIds = options.filter(option => !option.disabled).map(option => option.id);
    if (allSelected) {
      onChange([]);
    } else {
      onChange(allEnabledIds);
    }
    setAllSelected(!allSelected);
  };

  const toggleOption = (id: string) => {
    const updatedIds = selectedIds.includes(id)
      ? selectedIds.filter(selectedId => selectedId !== id)
      : [...selectedIds, id];
    onChange(updatedIds);
  };

  const anyEnabledNotSelected = options.some(option => !option.disabled && !selectedIds.includes(option.id));
  const allEnabledSelected = options.every(option => option.disabled || selectedIds.includes(option.id));

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={allEnabledSelected}
          indeterminate={anyEnabledNotSelected}
          onChange={toggleAll}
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
              disabled={option.disabled}
              onChange={() => toggleOption(option.id)}
            />
            {option.label}
          </label>
        </div>
      ))}
    </div>
  );
};

export { SelectAllGroup };
