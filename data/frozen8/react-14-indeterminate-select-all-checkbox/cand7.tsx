import React, { useState, useEffect } from 'react';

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
  const [allSelected, setAllSelected] = useState(false);
  const [someSelected, setSomeSelected] = useState(false);

  useEffect(() => {
    const allEnabledSelected = options.every(option => option.disabled || selectedIds.includes(option.id));
    const someEnabledSelected = options.some(option => option.disabled || selectedIds.includes(option.id));
    setAllSelected(allEnabledSelected);
    setSomeSelected(someEnabledSelected);
  }, [options, selectedIds]);

  const handleAllSelectChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newSelectedIds = event.target.checked
      ? options.filter(option => !option.disabled).map(option => option.id)
      : [];
    onChange(newSelectedIds);
  };

  const handleOptionChange = (optionId: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      onChange([...selectedIds, optionId]);
    } else {
      onChange(selectedIds.filter(id => id !== optionId));
    }
  };

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={allSelected}
          indeterminate={someSelected}
          onChange={handleAllSelectChange}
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
