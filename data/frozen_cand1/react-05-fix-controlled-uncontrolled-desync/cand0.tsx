import { useState, useEffect } from "react";

// Tricky edge cases:
// - When switching from uncontrolled to controlled mode, the internal state should reflect the new checked prop.
// - When switching from controlled to uncontrolled mode, the internal state should persist.
// - The component should handle changes from the parent by updating its internal state without toggling.
// - The component should notify the parent of changes through the onChange prop.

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
