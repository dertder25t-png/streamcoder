import { useState } from 'react';

// Tricky edge cases:
// - What if totalSteps is less than 1?
// - What if goTo is called with an index out of bounds?
// - How to handle invalid inputs like negative numbers?
// - What happens when calling next() or prev() at the boundaries?

export function useWizard(totalSteps: number): { step: number; next: () => void; prev: () => void; goTo: (s: number) => void } {
    if (totalSteps < 1) {
        throw new Error('totalSteps must be greater than 0');
    }

    const [step, setStep] = useState<number>(0);

    const next = () => {
        setStep((currentStep) => Math.min(currentStep + 1, totalSteps - 1));
    };

    const prev = () => {
        setStep((currentStep) => Math.max(currentStep - 1, 0));
    };

    const goTo = (index: number) => {
        if (index < 0 || index >= totalSteps) {
            throw new Error('index out of bounds');
        }
        setStep(index);
    };

    return { step, next, prev, goTo };
}
