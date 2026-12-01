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
  const [allChecked, setAllChecked] = useState(false);
  const [indeterminate, setIndeterminate] = useState(false);

  const handleOptionChange = (id: string) => {
    const nextIds = selectedIds.includes(id)
      ? selectedIds.filter((sid) => sid !== id)
      : [...selectedIds, id];
    onChange(nextIds);
  };

  const handleAllChange = () => {
    const enabledOptionIds = options.filter((option) => !option.disabled).map((option) => option.id);
    if (allChecked) {
      onChange([]);
    } else {
      onChange(enabledOptionIds);
    }
  };

  React.useEffect(() => {
    const enabledOptions = options.filter((option) => !option.disabled);
    const selectedOptionIds = enabledOptions.filter((option) => selectedIds.includes(option.id)).map((option) => option.id);
    if (selectedOptionIds.length === 0) {
      setAllChecked(false);
      setIndeterminate(false);
    } else if (selectedOptionIds.length === enabledOptions.length) {
      setAllChecked(true);
      setIndeterminate(false);
    } else {
      setAllChecked(false);
      setIndeterminate(true);
    }
  }, [options, selectedIds]);

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={allChecked}
          indeterminate={indeterminate}
          onChange={handleAllChange}
          aria-label="Select all"
        />
        Select all
      </label>
      {options.map((option) => (
        <label key={option.id}>
          <input
            type="checkbox"
            checked={selectedIds.includes(option.id)}
            disabled={option.disabled}
            onChange={() => handleOptionChange(option.id)}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
};

export { SelectAllGroup };
