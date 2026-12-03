import { useState } from 'react';

// Tricky edge cases:
// - If totalSteps is less than 1, it should clamp to 0.
// - next() and prev() should not allow step to go out of 0..totalSteps-1.
// - goTo(s) should clamp s to 0..totalSteps-1.

export function useWizard(totalSteps: number): { step: number; next: () => void; prev: () => void; goTo: (s: number) => void } {
  // Clamp totalSteps to at least 1
  totalSteps = Math.max(1, totalSteps);

  const [step, setStep] = useState(0);

  const next = () => {
    setStep((prevStep) => Math.min(prevStep + 1, totalSteps - 1));
  };

  const prev = () => {
    setStep((prevStep) => Math.max(prevStep - 1, 0));
  };

  const goTo = (s: number) => {
    setStep(Math.min(Math.max(s, 0), totalSteps - 1));
  };

  return { step, next, prev, goTo };
}
