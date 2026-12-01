import React, { useState } from 'react';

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

export const SelectAllGroup: React.FC<SelectAllGroupProps> = ({ options, selectedIds, onChange }) => {
  const [localSelectedIds, setLocalSelectedIds] = useState(selectedIds);

  const handleSelectAllChange = () => {
    const allEnabledIds = options.filter(option => !option.disabled).map(option => option.id);
    if (localSelectedIds.length === allEnabledIds.length) {
      setLocalSelectedIds([]);
      onChange([]);
    } else {
      setLocalSelectedIds(allEnabledIds);
      onChange(allEnabledIds);
    }
  };

  const handleOptionChange = (id: string) => {
    if (localSelectedIds.includes(id)) {
      setLocalSelectedIds(localSelectedIds.filter(i => i !== id));
      onChange(localSelectedIds.filter(i => i !== id));
    } else {
      setLocalSelectedIds([...localSelectedIds, id]);
      onChange([...localSelectedIds, id]);
    }
  };

  const isIndeterminate = localSelectedIds.length > 0 && localSelectedIds.length < options.filter(option => !option.disabled).length;

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={localSelectedIds.length === options.filter(option => !option.disabled).length}
          indeterminate={isIndeterminate}
          onChange={handleSelectAllChange}
        />
        Select all
      </label>
      {options.map(option => (
        <div key={option.id}>
          <label>
            <input
              type="checkbox"
              checked={localSelectedIds.includes(option.id)}
              disabled={option.disabled}
              onChange={() => handleOptionChange(option.id)}
            />
            {option.label}
          </label>
        </div>
      ))}
    </div>
  );
};
