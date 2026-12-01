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
  const [allSelected, setAllSelected] = useState<boolean>(false);
  const [someSelected, setSomeSelected] = useState<boolean>(false);

  useEffect(() => {
    const allIds = options.map(option => option.id);
    const allEnabledSelected = allIds.every(id => options.find(option => option.id === id)?.disabled !== true && selectedIds.includes(id));
    const someEnabledSelected = allIds.some(id => options.find(option => option.id === id)?.disabled !== true && selectedIds.includes(id));

    setAllSelected(allEnabledSelected);
    setSomeSelected(someEnabledSelected);
  }, [options, selectedIds]);

  const handleSelectAllChange = () => {
    const newSelectedIds = allSelected ? [] : options
      .filter(option => !option.disabled)
      .map(option => option.id);
    onChange(newSelectedIds);
  };

  const handleOptionChange = (id: string) => () => {
    const newSelectedIds = selectedIds.includes(id)
      ? selectedIds.filter(i => i !== id)
      : [...selectedIds, id];
    onChange(newSelectedIds);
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
      <span>Select all</span>
      {options.map(option => (
        <div key={option.id}>
          <input
            type="checkbox"
            checked={selectedIds.includes(option.id)}
            onChange={handleOptionChange(option.id)}
            disabled={option.disabled}
          />
          <label>{option.label}</label>
        </div>
      ))}
    </div>
  );
};

export { SelectAllGroup };
