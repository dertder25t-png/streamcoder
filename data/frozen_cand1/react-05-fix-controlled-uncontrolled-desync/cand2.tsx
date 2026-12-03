import { useState, useEffect } from "react";

// Trickiest edge cases:
// - When switching from uncontrolled to controlled mode, the internal state should not override the parent's value.
// - When switching from controlled to uncontrolled mode, the internal state should persist the last controlled value.
// - The component should correctly reflect the initial state based on both checked and defaultChecked props.
// - The component should handle parent updates to checked without reverting to defaultChecked.

export function SwitchControl({
  checked,
  defaultChecked,
  onChange,
}: {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (next: boolean) => void;
}) {
  const [isOn, setIsOn] = useState(checked ?? defaultChecked ?? false);

  useEffect(() => {
    // When the component is controlled, update the internal state to reflect the parent's value.
    if (checked !== undefined) {
      setIsOn(checked);
    }
  }, [checked]);

  const toggle = () => {
    const next = !isOn;
    setIsOn(next);
    onChange?.(next);
  };

  return (
    <button type="button" role="switch" aria-checked={isOn} onClick={toggle}>
      {isOn ? "On" : "Off"}
    </button>
  );
}
