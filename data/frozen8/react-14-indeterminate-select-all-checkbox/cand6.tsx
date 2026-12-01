import React, { useState, useEffect } from 'react';

export interface Option {
  id: string;
  label: string;
  disabled?: boolean;
}

export const SelectAllGroup: React.FC<{
  options: Option[];
  selectedIds: string[];
  onChange: (nextIds: string[]) => void;
}> = ({ options, selectedIds, onChange }) => {
  const [allSelected, setAllSelected] = useState<boolean | null>(null);

  useEffect(() => {
    if (options.length === 0) {
      setAllSelected(null);
    } else {
      const allEnabledSelected = options.every((option) =>
        selectedIds.includes(option.id) && !option.disabled
      );
      const someEnabledSelected = options.some((option) =>
        selectedIds.includes(option.id) && !option.disabled
      );
      setAllSelected(allEnabledSelected ? true : someEnabledSelected ? null : false);
    }
  }, [options, selectedIds]);

  const handleSelectAllChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const checked = event.target.checked;
    const nextIds = checked
      ? options
          .filter((option) => !option.disabled)
          .map((option) => option.id)
      : [];
    onChange(nextIds);
  };

  return (
    <div>
      <input
        type="checkbox"
        checked={allSelected === true}
        indeterminate={allSelected === null}
        onChange={handleSelectAllChange}
        aria-label="Select all"
      />
      {options.map((option) => (
        <label key={option.id}>
          <input
            type="checkbox"
            checked={selectedIds.includes(option.id)}
            onChange={(event) => {
              const checked = event.target.checked;
              const nextIds = checked
                ? [...selectedIds, option.id]
                : selectedIds.filter((id) => id !== option.id);
              onChange(nextIds);
            }}
            disabled={option.disabled}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
};
