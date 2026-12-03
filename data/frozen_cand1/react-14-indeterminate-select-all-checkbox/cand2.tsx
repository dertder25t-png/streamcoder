import React, { useState, useEffect } from 'react';

// Trickiest edge cases:
// - Handling indeterminate state when some but not all options are selected
// - Ensuring disabled options do not affect the "Select all" checkbox state
// - Cleaning up state on unmount

export function SelectAllGroup({ options, selectedIds, onChange }: { options: { id: string; label: string; disabled?: boolean }[], selectedIds: string[], onChange: (nextIds: string[]) => void }) {
    const [masterChecked, setMasterChecked] = useState(false);

    useEffect(() => {
        const allEnabledSelected = options.every(option => option.disabled ? true : selectedIds.includes(option.id));
        const someEnabledSelected = options.some(option => option.disabled ? true : selectedIds.includes(option.id));
        setMasterChecked(allEnabledSelected);
    }, [options, selectedIds]);

    const handleMasterChange = () => {
        const newSelectedIds = masterChecked ? [] : options.filter(option => !option.disabled).map(option => option.id);
        onChange(newSelectedIds);
        setMasterChecked(newSelectedIds.length === options.filter(option => !option.disabled).length);
    };

    const handleOptionChange = (id: string) => {
        const newSelectedIds = selectedIds.includes(id) ? selectedIds.filter(i => i !== id) : [...selectedIds, id];
        onChange(newSelectedIds);
        setMasterChecked(newSelectedIds.length === options.filter(option => !option.disabled).length);
    };

    return (
        <div>
            <label>
                <input
                    type="checkbox"
                    checked={masterChecked}
                    onChange={handleMasterChange}
                />
                Select all
            </label>
            {options.map(option => (
                <label key={option.id}>
                    <input
                        type="checkbox"
                        checked={selectedIds.includes(option.id)}
                        onChange={() => handleOptionChange(option.id)}
                        disabled={option.disabled}
                    />
                    {option.label}
                </label>
            ))}
        </div>
    );
}
