import { useState, useEffect } from "react";

// In controlled mode, the component should reflect the parent's checked prop
// and only update its internal state when the parent updates the checked prop.
// In uncontrolled mode, the component should start with defaultChecked ?? false
// and toggle its state based on user interactions, notifying the parent via onChange.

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
