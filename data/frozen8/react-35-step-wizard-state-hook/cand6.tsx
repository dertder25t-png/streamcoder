import React, { useState } from 'react';

export function useWizard(totalSteps: number): { step: number; next: () => void; prev: () => void; goTo: (s: number) => void } {
    const [step, setStep] = useState(0);

    const next = React.useCallback(() => {
        setStep((prevStep) => Math.min(prevStep + 1, totalSteps - 1));
    }, [totalSteps]);

    const prev = React.useCallback(() => {
        setStep((prevStep) => Math.max(prevStep - 1, 0));
    }, []);

    const goTo = React.useCallback((index: number) => {
        setStep((prevStep) => Math.max(0, Math.min(index, totalSteps - 1)));
    }, [totalSteps]);

    return { step, next, prev, goTo };
}
