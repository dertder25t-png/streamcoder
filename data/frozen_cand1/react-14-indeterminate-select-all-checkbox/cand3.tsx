import React, { useState, useEffect } from 'react';

interface Option {
  id: string;
  label: string;
  disabled?: boolean;
}

interface SelectAllGroupProps {
  options: Option[];
  selectedIds: string[];
  onChange(nextIds: string[]): void;
}

const SelectAllGroup: React.FC<SelectAllGroupProps> = ({ options, selectedIds, onChange }) => {
  const [allSelected, setAllSelected] = useState(false);
  const [someSelected, setSomeSelected] = useState(false);

  useEffect(() => {
    const allIds = options.map(option => option.id);
    const allSelectedLocal = allIds.every(id => selectedIds.includes(id));
    const someSelectedLocal = allIds.some(id => selectedIds.includes(id));
    setAllSelected(allSelectedLocal);
    setSomeSelected(someSelectedLocal);
  }, [options, selectedIds]);

  const handleMasterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const targetChecked = event.target.checked;
    if (targetChecked) {
      const enabledIds = options.filter(option => !option.disabled).map(option => option.id);
      onChange(enabledIds);
    } else {
      onChange([]);
    }
  };

  const handleOptionChange = (id: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const targetChecked = event.target.checked;
    const updatedIds = targetChecked ? [...selectedIds, id] : selectedIds.filter(selectedId => selectedId !== id);
    onChange(updatedIds);
  };

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={allSelected}
          indeterminate={someSelected}
          onChange={handleMasterChange}
        />
        Select all
      </label>
      {options.map(option => (
        <div key={option.id}>
          <label>
            <input
              type="checkbox"
              checked={selectedIds.includes(option.id)}
              onChange={handleOptionChange(option.id)}
              disabled={option.disabled}
            />
            {option.label}
          </label>
        </div>
      ))}
    </div>
  );
};

export { SelectAllGroup };
