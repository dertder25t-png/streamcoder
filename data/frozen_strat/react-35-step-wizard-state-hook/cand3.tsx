import { useState } from 'react';

export function useWizard(totalSteps: number): { step: number; next: () => void; prev: () => void; goTo: (s: number) => void } {
  if (totalSteps < 1) {
    throw new Error('totalSteps must be greater than 0');
  }

  const [step, setStep] = useState(0);

  const next = () => {
    setStep((prevStep) => (prevStep + 1) % totalSteps);
  };

  const prev = () => {
    setStep((prevStep) => (prevStep > 0 ? prevStep - 1 : totalSteps - 1));
  };

  const goTo = (index: number) => {
    if (index < 0 || index >= totalSteps) {
      throw new Error('index out of bounds');
    }
    setStep(index);
  };

  return { step, next, prev, goTo };
}
