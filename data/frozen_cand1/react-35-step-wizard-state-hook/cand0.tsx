import { useState } from 'react';

// Tricky edge cases:
// - What if totalSteps is less than 1?
// - What if totalSteps is not a number?
// - What if step is out of bounds when initializing?
// - What if step is out of bounds after calling next() or prev()?
// - What if step is out of bounds after calling goTo()?

export function useWizard(totalSteps: number): { step: number; next: () => void; prev: () => void; goTo: (s: number) => void } {
    if (typeof totalSteps !== 'number' || totalSteps < 1) {
        throw new Error('totalSteps must be a number greater than 0');
    }

    const [step, setStep] = useState<number>(0);

    const next = () => {
        setStep((prevStep) => Math.min(prevStep + 1, totalSteps - 1));
    };

    const prev = () => {
        setStep((prevStep) => Math.max(prevStep - 1, 0));
    };

    const goTo = (index: number) => {
        setStep((prevStep) => Math.min(Math.max(index, 0), totalSteps - 1));
    };

    return { step, next, prev, goTo };
}
