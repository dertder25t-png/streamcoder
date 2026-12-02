import { useState } from 'react';

export function useWizard(totalSteps: number): { step: number; next: () => void; prev: () => void; goTo: (s: number) => void } {
    // Clamp totalSteps to be at least 0 and an integer
    const clampedTotalSteps = Math.max(Math.floor(totalSteps), 0);

    const [step, setStep] = useState(0);

    const next = () => {
        setStep((prevStep) => Math.min(prevStep + 1, clampedTotalSteps - 1));
    };

    const prev = () => {
        setStep((prevStep) => Math.max(prevStep - 1, 0));
    };

    const goTo = (index: number) => {
        setStep((prevStep) => Math.min(Math.max(index, 0), clampedTotalSteps - 1));
    };

    return { step, next, prev, goTo };
}
