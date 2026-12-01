import React, { useState, useCallback } from 'react';

interface Step {
  id: string;
  title: string;
  content: React.ReactNode;
  isValid?: boolean;
}

interface StepWizardProps {
  steps: Step[];
  onComplete: () => void;
}

const StepWizard: React.FC<StepWizardProps> = ({ steps, onComplete }) => {
  const [activeStep, setActiveStep] = useState(0);

  const handleNext = useCallback(() => {
    if (steps[activeStep].isValid !== false && activeStep < steps.length - 1) {
      setActiveStep(activeStep + 1);
    }
  }, [activeStep, steps]);

  const handleBack = useCallback(() => {
    if (activeStep > 0) {
      setActiveStep(activeStep - 1);
    }
  }, [activeStep]);

  const handleFinish = useCallback(() => {
    if (steps[activeStep].isValid !== false) {
      onComplete();
    }
  }, [activeStep, onComplete]);

  const isLastStep = activeStep === steps.length - 1;

  return (
    <div>
      <div>
        {steps.map((step, index) => (
          <button
            key={step.id}
            onClick={() => setActiveStep(index)}
            disabled={index !== activeStep}
          >
            {step.title}
          </button>
        ))}
      </div>
      <div>{steps[activeStep].content}</div>
      <div>
        <button onClick={handleBack} disabled={activeStep === 0}>
          Back
        </button>
        <button onClick={handleNext} disabled={steps[activeStep].isValid === false}>
          {isLastStep ? 'Finish' : 'Next'}
        </button>
      </div>
    </div>
  );
};

export { StepWizard };
