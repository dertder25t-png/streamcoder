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
  const [masterChecked, setMasterChecked] = useState(false);
  const [indeterminate, setIndeterminate] = useState(false);

  useEffect(() => {
    const allEnabled = options.filter(option => !option.disabled);
    const allSelected = allEnabled.every(option => selectedIds.includes(option.id));
    const someSelected = allEnabled.some(option => selectedIds.includes(option.id));
    setMasterChecked(allSelected);
    setIndeterminate(someSelected && !allSelected);
  }, [options, selectedIds]);

  const handleMasterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newChecked = event.target.checked;
    const nextIds = newChecked ? options.filter(option => !option.disabled).map(option => option.id) : [];
    onChange(nextIds);
  };

  const handleOptionChange = (id: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const newChecked = event.target.checked;
    const nextIds = newChecked
      ? [...selectedIds, id]
      : selectedIds.filter(selectedId => selectedId !== id);
    onChange(nextIds);
  };

  return (
    <div>
      <input
        type="checkbox"
        checked={masterChecked}
        indeterminate={indeterminate}
        onChange={handleMasterChange}
        aria-label="Select all"
      />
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

export { SelectAllGroup };
