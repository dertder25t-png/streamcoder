import { useState } from 'react';

export function useWizard(totalSteps: number): { step: number; next: () => void; prev: () => void; goTo: (s: number) => void } {
    totalSteps = Math.max(0, totalSteps);
    const [step, setStep] = useState<number>(0);

    const next = () => {
        setStep((prevStep) => (prevStep + 1) % totalSteps);
    };

    const prev = () => {
        setStep((prevStep) => (prevStep + totalSteps - 1) % totalSteps);
    };

    const goTo = (index: number) => {
        setStep((prevStep) => {
            if (index < 0) return 0;
            if (index >= totalSteps) return totalSteps - 1;
            return index;
        });
    };

    return { step, next, prev, goTo };
}
